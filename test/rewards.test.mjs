import test from 'node:test';
import assert from 'node:assert/strict';
import {emptyLog,validateLog,loadLog,saveLog,claim,claimed,streak,month,treasures,sets,badgeList,wardrobe,LOG_KEY,BACKUP_KEY,exportLog,importLog} from '../src/rewards.mjs';
const at=(day,hour)=>new Date(2026,0,day,hour);
const brush=(log,day,hours=[7,20])=>hours.reduce((l,h)=>claim(l,at(day,h),()=>0).log,log);
const run=(from,to,log=emptyLog())=>{for(let d=from;d<=to;d++)log=brush(log,d);return log;};

test('one gift each morning and evening',()=>{
 const a=claim(emptyLog(),at(1,7));assert.equal(a.fresh,true);assert.equal(a.fullDay,false);assert.deepEqual(a.badges.map(b=>b.id),['first']);
 assert.equal(claim(a.log,at(1,9)).fresh,false);assert.equal(claimed(a.log,at(1,20)),false);
 const b=claim(a.log,at(1,20));assert.equal(b.fullDay,true);assert.equal(b.streak.days,1);assert.deepEqual(b.badges.map(x=>x.id),['day']);assert.equal(b.clothing.id,'bow');
});
test('only full days count, and today never breaks a streak',()=>{
 let log=run(1,3);assert.equal(streak(log,at(3,21)).days,3);assert.equal(streak(log,at(4,6)).days,3);
 log=brush(log,4,[7]);assert.equal(streak(log,at(4,21)).days,3);
 const lost=streak(log,at(5,6));assert.deepEqual([lost.days,lost.best],[0,3]);
});
test('a shield earned after seven days saves one missed day, across a month and clock change',()=>{
 const log=run(9,10,run(1,7));const s=streak(log,at(10,21));
 assert.deepEqual([s.days,s.shields,s.saved],[9,0,['2026-01-08']]);
 assert.equal(streak(log,at(12,6)).days,0);
 const spring=run(80,95);assert.equal(streak(spring,at(95,21)).days,16);assert.equal(streak(spring,at(95,21)).shields,2);
});
test('every gift is new: all treasures first, then gold, then nothing left',()=>{
 let log=emptyLog();const got=[];
 for(let i=0;i<treasures.length*2;i++){const r=claim(log,at(1+Math.floor(i/2),i%2?20:7));got.push(r.item);assert.equal(r.gold,i>=treasures.length);log=r.log;}
 assert.equal(new Set(got.slice(0,treasures.length)).size,treasures.length);assert.equal(claim(log,at(200,7)).item,null);
 assert.ok(['all','gold','s30','t50','early','night'].every(id=>log.badges.includes(id)));
 assert.equal(new Set(treasures).size,48);assert.ok(sets.every(s=>s.items.length===8));
});
test('earned badges stay after a lost streak',()=>{const log=brush(run(1,3),20);assert.ok(log.badges.includes('s3'));assert.equal(streak(log,at(20,21)).days,1);});
test('calendar starts on Monday and marks days',()=>{
 const m=month(brush(run(1,2),3,[7]),2026,0,at(3,12));assert.equal(m.blanks,3);assert.equal(m.days.length,31);
 assert.deepEqual([m.days[1].full,m.days[2].full,m.days[2].today,m.days[3].future],[true,false,true,true]);
});
test('old logs keep their stickers, damaged logs are refused',()=>{
 const old=validateLog({version:1,total:2,days:{'2026-12-23':['reggel','este']},wear:null});assert.deepEqual(Object.keys(old.items),['🦄','🌈']);
 for(const bad of [null,{version:3},{...emptyLog(),total:-1},{...emptyLog(),items:{x:1}},{...emptyLog(),badges:['x']},{...emptyLog(),days:{'2026-12-23':['dél']}}])assert.throws(()=>validateLog(bad));
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},log=run(1,5);saveLog(store,log);assert.ok(m.has(LOG_KEY));assert.deepEqual(loadLog(store),log);
 assert.equal(validateLog({...emptyLog(),wear:'crown'}).wear,null);assert.deepEqual(wardrobe(6).map(c=>c.id),['bow','hat']);assert.equal(badgeList.length,14);
});
test('a damaged save falls back to the previous one, and files round-trip',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},a=run(1,2),b=run(3,3,a);
 saveLog(store,a);saveLog(store,b);assert.deepEqual(loadLog(store),b);
 m.set(LOG_KEY,'{bad');assert.deepEqual(loadLog(store),a);
 saveLog(store,b);assert.deepEqual(validateLog(JSON.parse(m.get(BACKUP_KEY))),a);
 m.set(LOG_KEY,'{bad');m.delete(BACKUP_KEY);assert.throws(()=>loadLog(store));
 assert.deepEqual(importLog(exportLog(b)),b);assert.throws(()=>importLog('{}'));assert.throws(()=>importLog('x'));
});
