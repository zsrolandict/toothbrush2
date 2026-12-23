// Naptár, sorozat, gyűjtemény és jelvények. Minden a böngészőben marad.
export const LOG_KEY='fogmosas.naplo.v1',KEPT_DAYS=800,MAX_SHIELDS=2;
export const slots=Object.freeze(['reggel','este']);
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const slotOf=(d=new Date())=>d.getHours()<14?'reggel':'este';
const nextDay=key=>{const [y,m,d]=key.split('-').map(Number);return dayKey(new Date(y,m-1,d+1));};

export const sets=Object.freeze([
 {title:'Állatok',items:['🦊','🐝','🦋','🐢','🦜','🐼','🦔','🐿️']},
 {title:'Óceán',items:['🐙','🐳','🐬','🐠','🦀','🐚','🦭','🪸']},
 {title:'Finomságok',items:['🍓','🍩','🍉','🍦','🍒','🥐','🍍','🧁']},
 {title:'Világűr',items:['🚀','🪐','👽','🛸','🌟','🌙','☄️','🛰️']},
 {title:'Varázslat',items:['🦄','🌈','🏰','👑','🧚','🐉','🔮','🪄']},
 {title:'Kalandok',items:['🦖','🎈','🎸','⛄','🎨','🪁','🌻','🎡']}
]);
export const treasures=Object.freeze(sets.flatMap(set=>set.items));
const oldOrder=['🦄','🌈','🐙','🚀','🦖','🍓','🐳','🎈','🦋','🍩','🐝','🎸','🦊','⛄','🍉','🐢','🎨','🦜','🍦','🪁','🐬','🏰','🌻','👑'];
export const clothes=Object.freeze([
 {id:'bow',title:'Csokornyakkendő',need:2},{id:'hat',title:'Partisapka',need:6},{id:'glasses',title:'Napszemüveg',need:14},
 {id:'phones',title:'Fejhallgató',need:28},{id:'crown',title:'Korona',need:42},{id:'flowers',title:'Virágkoszorú',need:60},{id:'wizard',title:'Varázssüveg',need:90}
].map(Object.freeze));
export const wardrobe=total=>clothes.filter(item=>total>=item.need);

export const emptyLog=()=>({version:2,total:0,days:{},wear:null,items:{},badges:[]});
export function validateLog(raw){
 if(!raw||![1,2].includes(raw.version)||!Number.isSafeInteger(raw.total)||raw.total<0||!raw.days||typeof raw.days!=='object'||Array.isArray(raw.days))throw new Error('Invalid log');
 const days={};
 for(const [day,done] of Object.entries(raw.days)){
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Array.isArray(done)||new Set(done).size!==done.length||done.some(s=>!slots.includes(s)))throw new Error('Invalid log');
  days[day]=[...done];
 }
 // Az első változat matricái is megmaradnak.
 const source=raw.version===1?Object.fromEntries(oldOrder.slice(0,raw.total).map(i=>[i,1])):raw.items;
 if(!source||typeof source!=='object'||Array.isArray(source))throw new Error('Invalid log');
 const items={};
 for(const [item,count] of Object.entries(source)){if(!treasures.includes(item)||![1,2].includes(count))throw new Error('Invalid log');items[item]=count;}
 const badges=raw.version===1?[]:raw.badges;
 if(!Array.isArray(badges)||badges.some(id=>!badgeList.some(b=>b.id===id)))throw new Error('Invalid log');
 const wear=wardrobe(raw.total).some(item=>item.id===raw.wear)?raw.wear:null;
 return {version:2,total:raw.total,days,wear,items,badges:[...new Set(badges)]};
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
 const today=dayKey(date),keys=Object.keys(log.days).filter(k=>k<=today).sort();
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
 {id:'gold',icon:'✨',title:'10 aranykincs',goal:10,value:l=>Object.values(l.items).filter(n=>n===2).length}
].map(Object.freeze));

export const claimed=(log,date=new Date())=>Boolean(log.days[dayKey(date)]?.includes(slotOf(date)));
// Előbb minden kincsből jön egy, utána az aranyváltozatok. Ismétlődő, üres ajándék nincs.
export function claim(log,date=new Date(),random=Math.random){
 if(claimed(log,date))return {log,fresh:false,badges:[]};
 const day=dayKey(date),days={...log.days,[day]:[...(log.days[day]??[]),slotOf(date)]};
 for(const old of Object.keys(days).sort().slice(0,-KEPT_DAYS))delete days[old];
 const missing=treasures.filter(i=>!log.items[i]),plain=treasures.filter(i=>log.items[i]===1),pool=missing.length?missing:plain;
 const item=pool.length?pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]:null;
 const items=item?{...log.items,[item]:(log.items[item]??0)+1}:log.items;
 const next={...log,total:log.total+1,days,items},s=streak(next,date);
 const badges=badgeList.filter(b=>!log.badges.includes(b.id)&&b.value(next,s)>=b.goal);
 next.badges=[...log.badges,...badges.map(b=>b.id)];
 return {log:next,fresh:true,item,gold:Boolean(item&&!missing.length),badges,fullDay:days[day].length===2,streak:s,
  clothing:wardrobe(next.total).find(c=>c.need===next.total)??null};
}
export function month(log,year,index,date=new Date()){
 const {saved}=streak(log,date),first=new Date(year,index,1),blanks=(first.getDay()+6)%7,length=new Date(year,index+1,0).getDate(),today=dayKey(date);
 return {blanks,days:Array.from({length},(_,i)=>{
  const key=dayKey(new Date(year,index,i+1)),done=log.days[key]??[];
  return {day:i+1,done,full:done.length===2,saved:saved.includes(key),today:key===today,future:key>today};
 })};
}
