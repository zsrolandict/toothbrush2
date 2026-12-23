import {existsSync} from 'node:fs';
import {clothes,furs,scenes,can} from '../src/closet.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {treasure,picture,paints} from '../src/treasures.mjs';
import {emptyLog,validateLog,loadLog,saveLog,claim,claimed,streak,month,treasures,sets,badgeList,extras,feed,dirty,LOG_KEY,BACKUP_KEY,exportLog,importLog} from '../src/rewards.mjs';
const at=(day,hour)=>new Date(2026,0,day,hour);
const brush=(log,day,hours=[7,20])=>hours.reduce((l,h)=>claim(l,at(day,h),()=>0).log,log);
const run=(from,to,log=emptyLog())=>{for(let d=from;d<=to;d++)log=brush(log,d);return log;};

test('one gift each morning and evening',()=>{
 const a=claim(emptyLog(),at(1,7));assert.equal(a.fresh,true);assert.equal(a.fullDay,false);assert.deepEqual(a.badges.map(b=>b.id),['first']);
 assert.equal(claim(a.log,at(1,9)).fresh,false);assert.equal(claimed(a.log,at(1,20)),false);
 const b=claim(a.log,at(1,20));assert.equal(b.fullDay,true);assert.equal(b.streak.days,1);assert.deepEqual(b.badges.map(x=>x.id),['day']);assert.notEqual(a.extra,b.extra);assert.ok(b.log.owned.includes(a.extra)&&b.log.owned.includes(b.extra));assert.equal(Object.values(b.log.food).reduce((x,y)=>x+y),7);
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
 const old=validateLog({version:1,total:2,days:{'2026-12-23':['reggel','este']},wear:null});assert.deepEqual(Object.keys(old.items),[treasures[32],treasures[33]]);
 const mid=validateLog({...emptyLog(),total:2,items:{'🦊':1,'🎡':2}});assert.deepEqual(mid.items,{[treasures[0]]:1,[treasures[47]]:2});
 for(const bad of [null,{version:4},{...emptyLog(),total:-1},{...emptyLog(),items:{x:1}},{...emptyLog(),badges:['x']},{...emptyLog(),days:{'2026-12-23':['dél']}}])assert.throws(()=>validateLog(bad));
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},log=run(1,5);saveLog(store,log);assert.ok(m.has(LOG_KEY));assert.deepEqual(loadLog(store),log);
 assert.equal(badgeList.length,16);
 const worn=validateLog({version:2,total:6,days:{},items:{},badges:[],wear:'hat'});assert.deepEqual(worn.wear,{head:'hat'});assert.deepEqual(validateLog(worn),worn);assert.deepEqual(validateLog({version:2,total:1,days:{},items:{},badges:[],wear:'crown'}).wear,{});
 const purple={...emptyLog(),owned:['bow','violet','ej','hat'],fur:'violet',wear:{head:'hat'}},blue=validateLog(purple);assert.equal(blue.fur,'tiger');assert.deepEqual(blue.wear,{head:'hat'});assert.equal(validateLog({...blue,fur:'violet'}).fur,'violet');
 for(const bad of [{wear:{head:'crown'}},{wear:{head:'bow'}},{fur:'pink'},{scene:'x'},{food:{apple:-1}},{food:{x:1}},{owned:['bow']},{owned:['bow','bow','tiger','violet','ej']}])assert.throws(()=>validateLog({...emptyLog(),...bad}));
});
test('a damaged save falls back to the previous one, and files round-trip',()=>{
 const m=new Map(),store={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},a=run(1,2),b=run(3,3,a);
 saveLog(store,a);saveLog(store,b);assert.deepEqual(loadLog(store),b);
 m.set(LOG_KEY,'{bad');assert.deepEqual(loadLog(store),a);
 saveLog(store,b);assert.deepEqual(validateLog(JSON.parse(m.get(BACKUP_KEY))),a);
 m.set(LOG_KEY,'{bad');m.delete(BACKUP_KEY);assert.throws(()=>loadLog(store));
 assert.deepEqual(importLog(exportLog(b)),b);assert.throws(()=>importLog('{}'));assert.throws(()=>importLog('x'));
});
test('every treasure has its own title and picture',()=>{
 assert.equal(new Set(treasures.map(id=>treasure(id).title)).size,48);
 for(const id of treasures){const svg=picture(id);assert.doesNotMatch(svg,/NaN|undefined/);for(const [,name] of svg.matchAll(/url\(#(\w+)\)/g))assert.ok(paints.includes(`id="${name}"`),id+' '+name);}
});
test('feeding uses up food and dirties the teeth until the next brushing',()=>{
 let log=claim(emptyLog(),at(1,7)).log;assert.equal(dirty(log,at(1,8)),false);assert.equal(dirty(log,at(1,20)),true);
 const before=log.food.donut;log=feed(log,'donut');assert.equal(log.food.donut,before-1);assert.equal(dirty(log,at(1,8)),true);
 assert.equal(feed(emptyLog(),'pizza').snacked,false);const again=claim(log,at(1,9));assert.equal(again.fresh,false);assert.equal(dirty(again.log,at(1,9)),false);
});
test('every belonging is won once, then gifts still work',()=>{
 let log=emptyLog();const won=[];for(let i=0;i<extras.length;i++){const r=claim(log,at(1+Math.floor(i/2),i%2?20:7));won.push(r.extra);log=r.log;}
 assert.equal(new Set(won).size,extras.length);assert.equal(claim(log,at(300,7)).extra,null);assert.ok(log.badges.includes('style')&&log.badges.includes('artist'));
 const ids=[...clothes,...furs,...scenes].map(x=>x.id);assert.equal(new Set(ids).size,ids.length);
 for(const s of scenes)assert.ok(existsSync(new URL('../'+s.file,import.meta.url)),s.file);
 for(const c of clothes)for(const [,name] of c.art.matchAll(/url\(#(\w+)\)/g))assert.ok(paints.includes(`id="${name}"`),c.id+' '+name);
 for(const f of furs){assert.doesNotMatch(can(f.id),/NaN|undefined/);for(let y=60;y<370;y+=5)for(let x=35;x<365;x+=5)assert.ok(f.coats[f.pick(x,y)],f.id);}
});
test('a brushing after midnight still belongs to the evening before',()=>{
 let log=claim(emptyLog(),at(1,7)).log;const late=claim(log,new Date(2026,0,2,1));assert.equal(late.fullDay,true);assert.deepEqual(late.log.days,{'2026-01-01':['reggel','este']});
 assert.equal(claimed(late.log,new Date(2026,0,2,3)),true);assert.equal(claimed(late.log,new Date(2026,0,2,5)),false);assert.equal(streak(late.log,new Date(2026,0,2,1)).days,1);
});
