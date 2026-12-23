// A fogkefe csak időt és állapotot küld, nyomást és helyet nem.
// A Bluetooth-azonosítók forrása: github.com/mtheli/philips_sonicare_ble (MIT). Kódot nem vettünk át.
export const LOG_KEY='fogmosas.naplo.v1',GOAL=120,KEPT_DAYS=60;
export const slots=Object.freeze(['reggel','este']);
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const slotOf=(d=new Date())=>d.getHours()<14?'reggel':'este';
export const zones=Object.freeze(['Fent, az egyik oldalon!','Fent, a másik oldalon!','Lent, az egyik oldalon!','Lent, a másik oldalon!']);
export const zoneAt=(seconds,goal=GOAL)=>Math.min(3,Math.floor(Math.max(0,seconds)/goal*4));
export const stickers=Object.freeze(['🦄','🌈','🐙','🚀','🦖','🍓','🐳','🎈','🦋','🍩','🐝','🎸','🦊','⛄','🍉','🐢','🎨','🦜','🍦','🪁','🐬','🏰','🌻','👑']);
export const clothes=Object.freeze([
 {id:'bow',title:'Csokornyakkendő',need:2},{id:'hat',title:'Partisapka',need:5},{id:'glasses',title:'Napszemüveg',need:9},
 {id:'phones',title:'Fejhallgató',need:14},{id:'crown',title:'Korona',need:20}
].map(Object.freeze));
export const album=total=>stickers.slice(0,Math.min(total,stickers.length));
export const wardrobe=total=>clothes.filter(item=>total>=item.need);

export const emptyLog=()=>({version:1,total:0,days:{},wear:null});
export function validateLog(log){
 if(!log||log.version!==1||!Number.isSafeInteger(log.total)||log.total<0||!log.days||typeof log.days!=='object'||Array.isArray(log.days))throw new Error('Invalid log');
 const days={};
 for(const [day,done] of Object.entries(log.days)){
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Array.isArray(done)||new Set(done).size!==done.length||done.some(s=>!slots.includes(s)))throw new Error('Invalid log');
  days[day]=[...done];
 }
 const wear=wardrobe(log.total).some(item=>item.id===log.wear)?log.wear:null;
 return {version:1,total:log.total,days,wear};
}
export function loadLog(storage){const raw=storage.getItem(LOG_KEY);return raw===null?emptyLog():validateLog(JSON.parse(raw));}
export const saveLog=(storage,log)=>storage.setItem(LOG_KEY,JSON.stringify(validateLog(log)));
export const claimed=(log,date=new Date())=>Boolean(log.days[dayKey(date)]?.includes(slotOf(date)));
// Reggel és este egy-egy matrica jár. Az ismételt mosás nem hiba, csak nem ad újat.
export function claim(log,date=new Date()){
 if(claimed(log,date))return {log,fresh:false};
 const day=dayKey(date),days={...log.days,[day]:[...(log.days[day]??[]),slotOf(date)]};
 for(const old of Object.keys(days).sort().slice(0,-KEPT_DAYS))delete days[old];
 return {log:{...log,total:log.total+1,days},fresh:true};
}
export function lastWeek(log,date=new Date()){
 return Array.from({length:7},(_,i)=>{
  const d=new Date(date.getFullYear(),date.getMonth(),date.getDate()-6+i);
  return {label:['V','H','K','Sze','Cs','P','Szo'][d.getDay()],count:log.days[dayKey(d)]?.length??0};
 });
}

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
