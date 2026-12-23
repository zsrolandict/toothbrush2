import {createBrushSession,connectBrush,brushRequest,zones} from './brush.mjs';
import {slots,slotOf,dayKey,claimed,claim,loadLog,saveLog,exportLog,importLog,streak,month,sets,treasures,badgeList,clothes,wardrobe,MAX_SHIELDS} from './rewards.mjs';
import {monster} from './monster.mjs';
import {sound,wake,music,chime,say,hush} from './sound.mjs';

const $=id=>document.getElementById(id),bluetooth=navigator.bluetooth;
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
let log=null,remembered=null,stop=()=>{};
const pamacs=monster($('monster'));

function el(tag,text,parent){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;}
function button(text,action,main=false){const b=el('button',text,$('actions'));b.onclick=action;if(main)b.className='main';return b;}
function tell(text,aloud=false){$('line').textContent=text;if(aloud)say(text);}
function battery(value){$('battery').hidden=!(value<=15);$('battery').textContent=`🪫 A fogkefe merül (${value}%). Fogmosás után tedd a töltőre!`;}

const months=['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'];
let view=new Date(),current='calendar';
const tabs={
 calendar:['📅','Naptár',box=>{
  const y=view.getFullYear(),m=view.getMonth(),now=new Date(),s=streak(log),bar=el('div','',box);bar.className='month';
  const go=n=>()=>{view=new Date(y,m+n,1);rewards();};
  const back=el('button','‹',bar);back.setAttribute('aria-label','Előző hónap');back.onclick=go(-1);
  el('h2',y+'. '+months[m],bar);
  const on=el('button','›',bar);on.setAttribute('aria-label','Következő hónap');on.onclick=go(1);on.disabled=y===now.getFullYear()&&m===now.getMonth();
  const grid=el('div','',box);grid.className='calendar';
  for(const d of ['H','K','Sze','Cs','P','Szo','V'])el('small',d,grid);
  const {blanks,days}=month(log,y,m);
  for(let i=0;i<blanks;i++)el('i','',grid);
  for(const d of days){
   const cell=el('div','',grid);cell.className=[d.full&&'full',d.saved&&'saved',d.today&&'now',d.future&&'future'].filter(Boolean).join(' ');
   el('b',d.day,cell);el('span',(d.done.includes('reggel')?'☀️':'')+(d.done.includes('este')?'🌙':'')+(d.saved?'🛡️':''),cell);
   cell.setAttribute('role','img');cell.setAttribute('aria-label',months[m]+' '+d.day+'.: '+(d.done.join(' és ')||'nincs fogmosás')+(d.saved?', pajzs védte':''));
  }
  el('p',`🔥 ${s.days} napos sorozat · rekord: ${s.best} · 🛡️ ${s.shields} / ${MAX_SHIELDS}`,box);
  el('p','☀️ + 🌙 = teljes nap. Hét teljes nap után pajzsot kapsz, amely megvéd egy kimaradt napot.',box).className='hint';
 }],
 treasures:['🎁','Kincsek',box=>{
  el('p',`${Object.keys(log.items).length} / ${treasures.length} kincs · ✨ ${Object.values(log.items).filter(n=>n===2).length} arany`,box);
  for(const set of sets){
   const have=set.items.filter(i=>log.items[i]).length;
   el('h2',set.title+(have===set.items.length?' ✅':` · ${have} / ${set.items.length}`),box);
   const row=el('div','',box);row.className='album';
   for(const item of set.items){const n=log.items[item],cell=el('span',n?item:'?',row);cell.className=n===2?'gold':n?'':'locked';}
  }
 }],
 badges:['🏅','Érmek',box=>{
  const s=streak(log),grid=el('div','',box);grid.className='badges';
  for(const b of badgeList){
   const have=log.badges.includes(b.id),card=el('article','',grid);card.className=have?'have':'';
   el('b',b.icon,card);el('strong',b.title,card);el('small',have?'Megvan!':Math.min(b.goal,b.value(log,s))+' / '+b.goal,card);
  }
 }],
 clothes:['🎩','Ruhatár',box=>{
  const open=wardrobe(log.total),grid=el('div','',box);grid.className='clothes';
  for(const item of clothes){
   const have=open.includes(item),b=el('button',have?item.title:`🔒 ${item.title} · ${item.need}. fogmosás`,grid);
   b.disabled=!have;b.setAttribute('aria-pressed',String(log.wear===item.id));
   b.onclick=()=>{if(store({...log,wear:log.wear===item.id?null:item.id})){pamacs.dress(log.wear);rewards();}};
  }
 }],
 save:['💾','Mentés',box=>{
  el('p','Minden fogmosás után magától ment ezen a telefonon.',box);
  let last=null;try{last=localStorage.getItem('fogmosas.letoltve');}catch{}
  const grid=el('div','',box);grid.className='clothes';
  const down=el('button','⬇️ Mentés letöltése',grid);
  down.onclick=()=>{
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([exportLog(log)],{type:'application/json'}));
   a.href=url;a.download='pamacs-mentes-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
   try{localStorage.setItem('fogmosas.letoltve',dayKey());}catch{}rewards();
  };
  const label=el('label','⬆️ Visszatöltés fájlból',grid),input=el('input','',label);input.type='file';input.accept='.json,application/json';
  const info=el('p',last?'Utoljára letöltve: '+last:'Még nem töltöttél le mentést.',box);info.setAttribute('role','status');
  input.onchange=async()=>{
   box.querySelector('.confirm')?.remove();
   let incoming;try{incoming=importLog(await input.files[0].text());}catch{info.textContent='Ez a fájl nem Pamacs mentése, vagy megsérült. A mostani állás megmaradt.';return;}
   info.textContent=`A fájlban ${incoming.total} fogmosás van, a telefonon most ${log.total}.`;
   const b=el('button','Igen, a fájlt töltsd vissza',box);b.className='confirm';
   b.onclick=()=>{if(store(incoming))home();};
  };
  el('p','A böngésző adatainak törlésével vagy új telefonnál a helyi mentés elvész. Havonta egyszer töltsd le!',box).className='hint';
 }]
};
function rewards(){
 const s=streak(log),done=log.days[dayKey()]??[];
 $('flame').textContent='🔥 '+s.days;$('flame').setAttribute('aria-label',s.days+' napos sorozat');
 $('today').replaceChildren();
 for(const slot of slots){const n=el('span',(slot==='reggel'?'☀️ Reggel':'🌙 Este')+(done.includes(slot)?' ✅':''),$('today'));n.className=done.includes(slot)?'ok':'';}
 $('tabs').replaceChildren();$('tab').replaceChildren();
 for(const [id,[icon,title]] of Object.entries(tabs)){
  const b=el('button','',$('tabs'));el('span',icon,b);el('small',title,b);b.setAttribute('aria-pressed',String(id===current));b.onclick=()=>{current=id;view=new Date();rewards();};
 }
 tabs[current][2]($('tab'));
}
function store(next){
 try{saveLog(localStorage,next);log=next;return true;}
 catch{tell('A mentés nem sikerült. Ellenőrizd a telefon tárhelyét!');return false;}
}
function confetti(){
 const box=el('div','',document.body);box.className='confetti';box.setAttribute('aria-hidden','true');
 for(let i=0;i<46;i++){const n=el('i','',box);n.style.cssText=`left:${Math.random()*100}%;--c:${['#63ffc7','#ff6bb5','#ffd27a','#9b7bff','#8ff3ff'][i%5]};--d:${2.4+Math.random()*2}s;--w:${Math.random()*.8}s;--r:${Math.random()*900-450}deg`;}
 setTimeout(()=>box.remove(),5600);
}
function choices(){
 $('actions').replaceChildren();
 if(bluetooth)button(remembered?'🪥 Újracsatlakozás':'🪥 Fogkefe keresése',()=>{wake();play(true);},true);
 button('⏱ Fogmosó óra',()=>{wake();play(false);},!bluetooth);
}
function home(){
 stop();stop=()=>{};hush();document.body.className='';battery(100);$('gift').hidden=true;view=new Date();
 $('monster').style.setProperty('--share','0%');pamacs.paint();pamacs.dress(log.wear);$('time').textContent='0:00';
 tell(claimed(log)?'A mostani ajándékod megvan, de Pamacs bármikor szívesen mosakszik!':'Pamacs mindenféle finomságot evett. Mossatok fogat együtt!');
 choices();rewards();
}
function finish(){
 const prize=claim(log);
 if(prize.fresh&&!store(prize.log)){choices();return;}
 document.body.className='done';hush();pamacs.paint({share:1,done:true});chime(true);$('monster').style.setProperty('--share','100%');confetti();$('actions').replaceChildren();
 if(!prize.fresh){tell(`Ragyog a mosolyod! ${slotOf()==='reggel'?'Este':'Holnap reggel'} új ajándék vár.`);say('Ragyog a mosolyod!');button('✨ Kész',home,true);rewards();return;}
 // A jutalom már el van mentve, a doboz csak a meglepetés.
 tell('Ragyog a mosolyod! Ajándékod érkezett!',true);
 $('gift').hidden=false;$('gift').className='';$('gift').textContent='🎁';
 button('🎁 Kinyitom!',()=>{
  wake();chime(true);$('actions').replaceChildren();
  $('gift').textContent=prize.item??'🎉';$('gift').className='open'+(prize.gold?' gold':'');
  const lines=[prize.item?(prize.gold?'Aranykincset találtál!':'Új kincset találtál!'):'Az egész gyűjtemény arany!'];
  if(prize.fullDay)lines.push(`Teljes nap! 🔥 ${prize.streak.days} napos sorozat.`);
  for(const b of prize.badges)lines.push(`Új érem: ${b.icon} ${b.title}!`);
  if(prize.clothing)lines.push(`Pamacs új ruhája: ${prize.clothing.title}!`);
  tell(lines.join('\n'));say(lines.join(' ').replace(/\p{Extended_Pictographic}/gu,''));
  button('✨ Kész',()=>{current=prize.badges.length?'badges':prize.fullDay?'calendar':'treasures';home();},true);rewards();
 },true);
}
async function play(useBrush){
 stop();hush();$('actions').replaceChildren();
 navigator.storage?.persist?.().catch(()=>{});
 const session=play.session??=createBrushSession();
 let closed=false,link=null,timer=null,lock=null,zone=-1,was=false;
 stop=()=>{if(closed)return;closed=true;clearInterval(timer);link?.close();lock?.release().catch(()=>{});};
 const mine=stop;
 const show=()=>{
  const v=session.view;pamacs.paint(v);$('monster').style.setProperty('--share',v.share*100+'%');$('time').textContent=clock(v.seconds);
  if(v.done){$('time').textContent=clock(v.goal);mine();play.session=null;finish();return;}
  if(v.running&&(!was||v.zone!==zone)){if(zone>=0&&v.zone>zone)chime();zone=v.zone;tell(zones[zone],true);}
  else if(was&&!v.running)tell('Pamacs megvár. Folytassuk, ha készen állsz!',true);
  if(was!==v.running){music(v.running);document.body.className=v.running?'playing':'';}
  was=v.running;
 };
 navigator.wakeLock?.request('screen').then(l=>{if(closed)l.release();else lock=l;}).catch(()=>{});
 button('‹ Abbahagyom',()=>{play.session=null;home();});
 if(!useBrush){
  let elapsed=session.view.seconds*1000,last=Date.now(),paused=false;
  const b=button('⏸ Szünet',()=>{paused=!paused;last=Date.now();b.textContent=paused?'▶ Folytatás':'⏸ Szünet';session.update({state:paused?1:2});show();},true);
  session.update({state:2,seconds:session.view.seconds});show();
  timer=setInterval(()=>{const now=Date.now();if(!paused){elapsed+=now-last;session.update({seconds:Math.floor(elapsed/1000)});show();}last=now;},250);
  return;
 }
 if(!remembered){
  tell('Nyomd meg a fogkefe gombját, és válaszd ki a listából!');
  try{remembered=await bluetooth.requestDevice(brushRequest);}
  catch(error){
   if(closed)return;mine();
   tell(error.name==='NotFoundError'?'Nem választottál fogkefét. Vedd le a töltőről, nyomd meg a gombját, és próbáljuk újra!':'A Bluetooth nem érhető el. Kapcsold be, és engedélyezd a Chrome-nak!');
   choices();return;
  }
  if(closed)return;
 }
 tell('Pamacs keresi a fogkefét…');
 link=connectBrush(remembered,{
  onData(patch){if(closed)return;if(patch.battery!==undefined){battery(patch.battery);return;}session.update(patch);show();},
  onLost(){if(closed)return;session.pause();show();mine();tell('Elszaladt a fogkefe jele. Nyomd meg a gombját, és hívjuk vissza!',true);choices();}
 });
 try{if(await link.start()&&!closed&&!session.view.running)tell('Megvan! Kapcsold be a fogkefét, és indulhat!',true);}
 catch{if(closed)return;mine();remembered=null;tell('Nem találjuk a fogkefét. Zárd be a Philips appot, nyomd meg a kefe gombját, és próbáljuk újra!');choices();}
}
$('sound').onclick=()=>{
 sound.on=!sound.on;$('sound').textContent=sound.on?'🔊':'🔇';$('sound').setAttribute('aria-pressed',String(sound.on));
 try{localStorage.setItem('fogmosas.hang',sound.on?'1':'0');}catch{}
 if(sound.on){wake();music(document.body.className==='playing');}else hush();
};
try{if(localStorage.getItem('fogmosas.hang')==='0')$('sound').click();}catch{}
try{log=loadLog(localStorage);home();}
catch{tell('A fogmosásnapló nem olvasható, ezért nem írtuk felül. Kérj segítséget egy felnőttől!');}
