import test from 'node:test';
import assert from 'node:assert/strict';
import {createBrushSession,connectBrush,zoneAt} from '../src/brush.mjs';

test('a full brushing completes at the goal, or one second short when the handle stops itself',()=>{
 const s=createBrushSession();s.update({state:2});s.update({seconds:13});s.update({goal:120});
 for(let i=14;i<120;i++)assert.equal(s.update({seconds:i}).done,false);
 assert.equal(s.update({state:1}).done,true);
 const t=createBrushSession();t.update({state:2,seconds:119});assert.equal(t.update({seconds:120}).done,true);
});
test('the time left over from an earlier brushing never pays',()=>{
 const s=createBrushSession();s.update({state:1});s.update({seconds:120});
 assert.deepEqual([s.view.done,s.view.seconds],[false,0]);
 assert.equal(s.update({state:2}).done,false);
 assert.equal(s.update({state:1}).done,false);
 s.update({state:2});assert.equal(s.update({seconds:1}).seconds,1);
});
test('a pause keeps the brushed time, whether the handle resumes or restarts its counter',()=>{
 const s=createBrushSession();s.update({state:2,seconds:60});s.update({state:1});assert.equal(s.view.running,false);
 s.update({state:2});assert.equal(s.update({seconds:61}).seconds,61);
 s.update({state:1});s.update({state:2});assert.equal(s.update({seconds:0}).seconds,61);
 assert.equal(s.update({seconds:59}).done,true);
});
test('zones split the goal into quarters and bad goals are ignored',()=>{
 assert.deepEqual([0,29,30,60,90,500].map(n=>zoneAt(n)),[0,0,1,2,3,3]);
 const s=createBrushSession();s.update({goal:0});assert.equal(s.view.goal,120);
});
function fakeBrush({failures=0,battery=true}={}){
 const device=new EventTarget(),chars={};let left=failures;
 const values={'4010':[1],'4090':[0,0],'4091':[120,0],...(battery?{battery_level:[7]}:{})};
 device.gatt={connected:false,async connect(){if(left-->0)throw new Error('gatt');this.connected=true;return this;},
  disconnect(){if(!this.connected)return;this.connected=false;device.dispatchEvent(new Event('gattserverdisconnected'));},
  async getPrimaryService(){return {async getCharacteristic(id){
   const key=id==='battery_level'?id:id.slice(-4);if(!values[key])throw new Error('missing');
   const c=new EventTarget();c.properties={notify:key!=='4091'};c.startNotifications=async()=>c;c.readValue=async()=>new DataView(new Uint8Array(values[key]).buffer);
   c.push=bytes=>{c.value=new DataView(new Uint8Array(bytes).buffer);c.dispatchEvent(new Event('characteristicvaluechanged'));};
   return chars[key]=c;
  }};}};
 return {device,chars};
}
test('the link retries, decodes values, reports a lost handle and stays silent after closing',async()=>{
 const {device,chars}=fakeBrush({failures:1});let data={},lost=0;
 const link=connectBrush(device,{onData:p=>Object.assign(data,p),onLost:()=>lost++,wait:0});
 assert.equal(await link.start(),true);assert.deepEqual(data,{state:1,seconds:0,goal:120,battery:7});
 chars['4090'].push([44,1]);assert.equal(data.seconds,300);
 device.gatt.disconnect();assert.equal(lost,1);
 link.close();chars['4090'].push([1,0]);assert.equal(data.seconds,300);
});
test('a missing optional value is tolerated, but repeated connection failure is reported',async()=>{
 const ok=fakeBrush({battery:false});assert.equal(await connectBrush(ok.device,{onData(){},onLost(){},wait:0}).start(),true);
 const bad=fakeBrush({failures:9});await assert.rejects(connectBrush(bad.device,{onData(){},onLost(){},wait:0}).start());
});
