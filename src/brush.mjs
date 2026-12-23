// A fogkefe csak időt és állapotot küld, nyomást és helyet nem.
// A Bluetooth-azonosítók forrása: github.com/mtheli/philips_sonicare_ble (MIT). Kódot nem vettünk át.
export const GOAL=120;
export const zones=Object.freeze(['Fent, az egyik oldalon!','Fent, a másik oldalon!','Lent, az egyik oldalon!','Lent, a másik oldalon!']);
export const zoneAt=(seconds,goal=GOAL)=>Math.min(3,Math.floor(Math.max(0,seconds)/goal*4));

// Az előző mosás ideje a kefében marad. Csak azt számoljuk, amit járó motorral, a cél előtt is láttunk.
// Ha szünet után a kefe nulláról indul, a már megmosott idő megmarad.
export function createBrushSession(){
 let running=false,seen=false,seconds=0,carry=0,goal=GOAL,done=false;
 const total=()=>seen?carry+seconds:0;
 return {
  update(patch){
   if(patch.goal>=30&&patch.goal<=600)goal=patch.goal;
   if(patch.state!==undefined)running=patch.state===2;
   if(Number.isInteger(patch.seconds)&&patch.seconds>=0){
    if(seen&&patch.seconds<seconds)carry+=seconds;
    seconds=patch.seconds;
    if(running&&seconds<goal)seen=true;
   }
   // A kefe a célnál magától áll le, az utolsó időjelzés el is maradhat.
   if(total()>=(running?goal:goal-1))done=true;
   return this.view;
  },
  pause(){running=false;},
  get view(){const time=Math.min(goal,total());return {running,seconds:time,goal,done,share:time/goal,zone:zoneAt(time,goal)};}
 };
}

const philips=id=>'477ea600-a260-11e4-ae37-0002a5d5'+id;
const SONICARE=philips('0001'),ROUTINE=philips('0002');
const number=view=>{let n=0;for(let i=Math.min(4,view.byteLength)-1;i>=0;i--)n=n*256+view.getUint8(i);return n;};
const fields=[
 [SONICARE,philips('4010'),'state',true],[ROUTINE,philips('4090'),'seconds',true],
 [ROUTINE,philips('4091'),'goal',false],['battery_service','battery_level','battery',false]
];
export const brushRequest=Object.freeze({filters:[{services:[SONICARE]},{namePrefix:'Sonicare'},{namePrefix:'Philips Sonicare'}],optionalServices:[SONICARE,ROUTINE,'battery_service']});

// Előbb feliratkozunk, utána olvasunk: feliratkozás nélkül a kefe pár másodperc múlva bont.
async function listen(server,onData,active){
 const found=[];
 for(const [service,id,key,needed] of fields){
  try{
   const c=await (await server.getPrimaryService(service)).getCharacteristic(id);
   if(c.properties.notify||c.properties.indicate){
    c.addEventListener('characteristicvaluechanged',event=>{if(active())onData({[key]:number(event.target.value)});});
    await c.startNotifications();
   }
   found.push([c,key,needed]);
  }catch(error){if(needed)throw error;}
 }
 for(const [c,key,needed] of found){
  // Böngészőnként eltér, hogy az olvasás kiváltja-e a fenti eseményt. Az ismételt érték ártalmatlan.
  try{
   const value=await c.readValue();
   if(active())onData({[key]:number(value)});
  }catch(error){if(needed)throw error;}
 }
}
export function connectBrush(device,{onData,onLost,attempts=3,wait=1000}){
 let open=true,ready=false;
 const lost=()=>{if(open&&ready){ready=false;onLost();}};
 device.addEventListener('gattserverdisconnected',lost);
 return {
  async start(){
   for(let i=1;open;i++){
    try{
     const server=await device.gatt.connect();
     if(!open){device.gatt.disconnect();return false;}
     await listen(server,onData,()=>open);
     if(!device.gatt.connected)throw new Error('Disconnected');
     ready=open;return open;
    }catch(error){
     if(device.gatt.connected)device.gatt.disconnect();
     if(i>=attempts)throw error;
     await new Promise(resolve=>setTimeout(resolve,wait));
    }
   }
   return false;
  },
  close(){open=false;device.removeEventListener('gattserverdisconnected',lost);if(device.gatt.connected)device.gatt.disconnect();}
 };
}
