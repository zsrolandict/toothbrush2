import {createBrushSession,connectBrush,brushRequest,zones,slotOf,claimed,claim,loadLog,saveLog,lastWeek,album,wardrobe,stickers,clothes} from './brush.mjs';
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

function rewards(){
 $('week').replaceChildren();$('album').replaceChildren();$('clothes').replaceChildren();
 for(const {label,count} of lastWeek(log)){const d=el('span','',$('week'));el('b','⭐'.repeat(count)||'·',d);el('small',label,d);}
 const mine=album(log.total);
 $('count').textContent=`${mine.length} / ${stickers.length} matrica`;
 stickers.forEach((s,i)=>{const n=el('span',i<mine.length?s:'?',$('album'));if(i>=mine.length)n.className='locked';});
 const open=wardrobe(log.total);
 for(const item of clothes){
  const have=open.includes(item),b=el('button',have?item.title:`🔒 ${item.title} · ${item.need}. fogmosás`,$('clothes'));
  b.disabled=!have;b.setAttribute('aria-pressed',String(log.wear===item.id));
  b.onclick=()=>{const next={...log,wear:log.wear===item.id?null:item.id};if(store(next))home();};
 }
}
function store(next){
 try{saveLog(localStorage,next);log=next;return true;}
 catch{tell('A mentés nem sikerült. Ellenőrizd a telefon tárhelyét!');return false;}
}
function choices(){
 $('actions').replaceChildren();
 if(bluetooth)button(remembered?'🪥 Újracsatlakozás':'🪥 Fogkefe keresése',()=>{wake();play(true);},true);
 button('⏱ Fogmosó óra',()=>{wake();play(false);},!bluetooth);
}
function home(){
 stop();stop=()=>{};hush();document.body.className='';battery(100);
 pamacs.paint();pamacs.dress(log.wear);$('time').textContent='0:00';
 tell(claimed(log)?'A mostani matricád megvan, de Pamacs bármikor szívesen mosakszik!':'Pamacs mindenféle finomságot evett. Mossatok fogat együtt!');
 choices();rewards();
}
function finish(){
 const {log:next,fresh}=claim(log),before=wardrobe(log.total).length;
 if(fresh&&!store(next)){choices();return;}
 document.body.className='done';hush();
 const prize=fresh?stickers[log.total-1]:null,item=fresh&&wardrobe(log.total).length>before?wardrobe(log.total).at(-1):null;
 pamacs.paint({share:1,done:true});chime(true);
 tell(prize?`Ragyog a mosolyod! Új matricád: ${prize}`+(item?` És Pamacs új ruhája: ${item.title}!`:''):
  fresh?'Ragyog a mosolyod! A matricaalbum már tele van!':`Ragyog a mosolyod! ${slotOf()==='reggel'?'Este':'Reggel'} új matrica vár.`);
 say('Ragyog a mosolyod! Szuper voltál!');
 $('actions').replaceChildren();button('✨ Kész',home,true);rewards();
}
async function play(useBrush){
 stop();hush();$('actions').replaceChildren();
 const session=play.session??=createBrushSession();
 let closed=false,link=null,timer=null,lock=null,zone=-1,was=false;
 stop=()=>{if(closed)return;closed=true;clearInterval(timer);link?.close();lock?.release().catch(()=>{});};
 const mine=stop;
 const show=()=>{
  const v=session.view;pamacs.paint(v);$('time').textContent=clock(v.seconds);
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
