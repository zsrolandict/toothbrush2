// Naptár, sorozat, gyűjtemény és jelvények. Minden a böngészőben marad.
import {treasureSets} from './treasures.mjs';
import {belongings,starters,clothes,furs,scenes,foods,slotsOfBody} from './closet.mjs';
export const LOG_KEY='fogmosas.naplo.v1',KEPT_DAYS=800,MAX_SHIELDS=2,MAX_FOOD=99;
export const slots=Object.freeze(['reggel','este']);
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// A telefon órája dönt: hajnali 4 és délután 2 között reggel van, utána este. Az éjfél utáni fogmosás még az előző estéhez tartozik.
export const slotOf=(d=new Date())=>d.getHours()>=4&&d.getHours()<14?'reggel':'este';
export const brushDay=(d=new Date())=>dayKey(d.getHours()<4?new Date(d.getFullYear(),d.getMonth(),d.getDate()-1):d);
const nextDay=key=>{const [y,m,d]=key.split('-').map(Number);return dayKey(new Date(y,m-1,d+1));};

export const sets=treasureSets;
export const treasures=Object.freeze(sets.flatMap(set=>set.items));
// Az első változatok matricáiból és jeleiből sorban ugyanannyi új kincs lesz.
const oldItems=['🦊','🐝','🦋','🐢','🦜','🐼','🦔','🐿️','🐙','🐳','🐬','🐠','🦀','🐚','🦭','🪸','🍓','🍩','🍉','🍦','🍒','🥐','🍍','🧁','🚀','🪐','👽','🛸','🌟','🌙','☄️','🛰️','🦄','🌈','🏰','👑','🧚','🐉','🔮','🪄','🦖','🎈','🎸','⛄','🎨','🪁','🌻','🎡'];
const oldOrder=['🦄','🌈','🐙','🚀','🦖','🍓','🐳','🎈','🦋','🍩','🐝','🎸','🦊','⛄','🍉','🐢','🎨','🦜','🍦','🪁','🐬','🏰','🌻','👑'];
// Az első két változat ruhái ennyi fogmosásnál nyíltak meg; a régi mentésből ezek megmaradnak.
const oldClothes=[['bow',2],['hat',6],['glasses',14],['phones',28],['crown',42],['flowers',60],['wizard',90]];
export const extras=Object.freeze(belongings.filter(id=>!starters.includes(id)));
export const emptyLog=()=>({version:3,total:0,days:{},items:{},badges:[],owned:[...starters],wear:{},fur:'tiger',scene:'ej',food:{apple:2,donut:1},snacked:false});
export function validateLog(raw){
 if(!raw||![1,2,3].includes(raw.version)||!Number.isSafeInteger(raw.total)||raw.total<0||!raw.days||typeof raw.days!=='object'||Array.isArray(raw.days))throw new Error('Invalid log');
 const days={};
 for(const [day,done] of Object.entries(raw.days)){
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Array.isArray(done)||new Set(done).size!==done.length||done.some(s=>!slots.includes(s)))throw new Error('Invalid log');
  days[day]=[...done];
 }
 // Az első változat matricái is megmaradnak.
 const source=raw.version===1?Object.fromEntries(oldOrder.slice(0,raw.total).map(i=>[i,1])):raw.items;
 if(!source||typeof source!=='object'||Array.isArray(source))throw new Error('Invalid log');
 const items={};
 for(const [name,count] of Object.entries(source)){const item=treasures[oldItems.indexOf(name)]??name;if(!treasures.includes(item)||![1,2].includes(count))throw new Error('Invalid log');items[item]=count;}
 const badges=raw.version===1?[]:raw.badges;
 if(!Array.isArray(badges)||badges.some(id=>!badgeList.some(b=>b.id===id)))throw new Error('Invalid log');
 const base={version:3,total:raw.total,days,items,badges:[...new Set(badges)]};
 if(raw.version<3){
  const owned=[...new Set([...starters,...oldClothes.filter(([,need])=>raw.total>=need).map(([id])=>id)])],worn=clothes.find(c=>c.id===raw.wear&&owned.includes(c.id));
  return {...emptyLog(),...base,owned,wear:worn?{[worn.slot]:worn.id}:{}};
 }
 // A kék tigris előtti mentésben Derpy még lila volt: megkapja az új bundát, minden mása marad.
 const late=Array.isArray(raw.owned)&&!raw.owned.includes('tiger'),owned=late?[...raw.owned,'tiger']:raw.owned,fur=late&&raw.fur==='violet'?'tiger':raw.fur;
 const {wear,scene,food}=raw,mine=(list,id)=>owned.includes(id)&&list.some(x=>x.id===id);
 if(!Array.isArray(owned)||new Set(owned).size!==owned.length||owned.some(id=>!belongings.includes(id))||starters.some(id=>!owned.includes(id)))throw new Error('Invalid log');
 if(!wear||typeof wear!=='object'||Array.isArray(wear)||Object.entries(wear).some(([slot,id])=>!slotsOfBody.includes(slot)||!mine(clothes.filter(c=>c.slot===slot),id)))throw new Error('Invalid log');
 if(!mine(furs,fur)||!mine(scenes,scene)||typeof raw.snacked!=='boolean')throw new Error('Invalid log');
 if(!food||typeof food!=='object'||Array.isArray(food)||Object.entries(food).some(([id,n])=>!foods.some(x=>x.id===id)||!Number.isSafeInteger(n)||n<0||n>MAX_FOOD))throw new Error('Invalid log');
 return {...base,owned:[...owned],wear:{...wear},fur,scene,food:{...food},snacked:raw.snacked};
}
// Két példány van: ha a fő mentés sérült, az előző állapot töltődik be. Üres állás sosem indul hiba miatt.
export const BACKUP_KEY=LOG_KEY+'.elozo';
export function loadLog(storage){
 const raw=storage.getItem(LOG_KEY),spare=storage.getItem(BACKUP_KEY);
 if(raw===null)return spare===null?emptyLog():validateLog(JSON.parse(spare));
 try{return validateLog(JSON.parse(raw));}
 catch(error){if(spare===null)throw error;return validateLog(JSON.parse(spare));}
}
export function saveLog(storage,log){
 const next=JSON.stringify(validateLog(log)),old=storage.getItem(LOG_KEY);
 try{if(old!==null&&old!==next){validateLog(JSON.parse(old));storage.setItem(BACKUP_KEY,old);}}catch{/* Sérült állapot nem írja felül a jó másolatot. */}
 storage.setItem(LOG_KEY,next);
}
export const exportLog=log=>JSON.stringify({app:'pamacs-fogmosas',log:validateLog(log)},null,1);
export function importLog(text){
 if(text.length>300000)throw new Error('Too large');
 const file=JSON.parse(text);if(file?.app!=='pamacs-fogmosas')throw new Error('Not a save file');
 return validateLog(file.log);
}

// Egy nap akkor teljes, ha reggel és este is volt fogmosás. A mai, még nyitott nap nem szakít meg semmit.
// Minden hetedik teljes nap után pajzs jár; egy pajzs egy kihagyott napot véd meg.
export function streak(log,date=new Date()){
 const today=brushDay(date),keys=Object.keys(log.days).filter(k=>k<=today).sort();
 let days=0,best=0,shields=0;const saved=[];
 if(keys.length)for(let key=keys[0];key<=today;key=nextDay(key)){
  if(log.days[key]?.length===2){days++;best=Math.max(best,days);if(days%7===0)shields=Math.min(MAX_SHIELDS,shields+1);}
  else if(key<today&&days){if(shields){shields--;saved.push(key);}else days=0;}
 }
 return {days,best,shields,saved};
}
const count=(log,slot)=>Object.values(log.days).filter(d=>d.includes(slot)).length;
const full=log=>Object.values(log.days).filter(d=>d.length===2).length;
const setsDone=log=>sets.filter(set=>set.items.every(i=>log.items[i])).length;
export const badgeList=Object.freeze([
 {id:'first',icon:'🪥',title:'Első fogmosás',goal:1,value:l=>l.total},
 {id:'day',icon:'🌞',title:'Első teljes nap',goal:1,value:full},
 {id:'s3',icon:'🔥',title:'3 napos sorozat',goal:3,value:(l,s)=>s.best},
 {id:'s7',icon:'🚒',title:'Egyhetes sorozat',goal:7,value:(l,s)=>s.best},
 {id:'s14',icon:'🌋',title:'Kéthetes sorozat',goal:14,value:(l,s)=>s.best},
 {id:'s30',icon:'🏆',title:'30 napos sorozat',goal:30,value:(l,s)=>s.best},
 {id:'early',icon:'🐓',title:'Korán kelő · 10 reggel',goal:10,value:l=>count(l,'reggel')},
 {id:'night',icon:'🦉',title:'Éjjeli bagoly · 10 este',goal:10,value:l=>count(l,'este')},
 {id:'t25',icon:'🥉',title:'25 fogmosás',goal:25,value:l=>l.total},
 {id:'t50',icon:'🥈',title:'50 fogmosás',goal:50,value:l=>l.total},
 {id:'t100',icon:'🥇',title:'100 fogmosás',goal:100,value:l=>l.total},
 {id:'set',icon:'🧩',title:'Első teljes gyűjtemény',goal:1,value:setsDone},
 {id:'all',icon:'💎',title:'Mind a hat gyűjtemény',goal:6,value:setsDone},
 {id:'gold',icon:'✨',title:'10 aranykincs',goal:10,value:l=>Object.values(l.items).filter(n=>n===2).length},
 {id:'style',icon:'👒',title:'Divattigris · 10 ruha',goal:10,value:l=>clothes.filter(c=>l.owned.includes(c.id)).length},
 {id:'artist',icon:'🎨',title:'Bundafestő · 7 spray',goal:7,value:l=>furs.filter(c=>l.owned.includes(c.id)).length}
].map(Object.freeze));

export const claimed=(log,date=new Date())=>Boolean(log.days[brushDay(date)]?.includes(slotOf(date)));
// Előbb minden kincsből jön egy, utána az aranyváltozatok. Ismétlődő, üres ajándék nincs.
export function claim(log,date=new Date(),random=Math.random){
 if(claimed(log,date))return {log:{...log,snacked:false},fresh:false,badges:[]};
 const day=brushDay(date),days={...log.days,[day]:[...(log.days[day]??[]),slotOf(date)]};
 for(const old of Object.keys(days).sort().slice(0,-KEPT_DAYS))delete days[old];
 const missing=treasures.filter(i=>!log.items[i]),plain=treasures.filter(i=>log.items[i]===1),pool=missing.length?missing:plain;
 const item=pool.length?pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]:null;
 const items=item?{...log.items,[item]:(log.items[item]??0)+1}:log.items;
 const pick=list=>list[Math.min(list.length-1,Math.floor(random()*list.length))],wanted=extras.filter(id=>!log.owned.includes(id));
 // Minden fogmosás hoz egy új holmit Derpynek, amíg van, és két falatot.
 const extra=wanted.length?pick(wanted):null,owned=extra?[...log.owned,extra]:log.owned,snacks=[pick(foods),pick(foods)],food={...log.food};
 for(const {id} of snacks)food[id]=Math.min(MAX_FOOD,(food[id]??0)+1);
 const next={...log,total:log.total+1,days,items,owned,food,snacked:false},s=streak(next,date);
 const badges=badgeList.filter(b=>!log.badges.includes(b.id)&&b.value(next,s)>=b.goal);
 next.badges=[...log.badges,...badges.map(b=>b.id)];
 return {log:next,fresh:true,item,gold:Boolean(item&&!missing.length),badges,fullDay:days[day].length===2,streak:s,extra,snacks};
}
export function feed(log,id){
 if(!(log.food[id]>0))return log;
 return {...log,food:{...log.food,[id]:log.food[id]-1},snacked:true};
}
export const dirty=(log,date=new Date())=>log.snacked||!claimed(log,date);
export function month(log,year,index,date=new Date()){
 const {saved}=streak(log,date),first=new Date(year,index,1),blanks=(first.getDay()+6)%7,length=new Date(year,index+1,0).getDate(),today=brushDay(date);
 return {blanks,days:Array.from({length},(_,i)=>{
  const key=dayKey(new Date(year,index,i+1)),done=log.days[key]??[];
  return {day:i+1,done,full:done.length===2,saved:saved.includes(key),today:key===today,future:key>today};
 })};
}
