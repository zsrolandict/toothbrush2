import {createBrushSession,connectBrush,brushRequest,zones} from './brush.mjs';
import {slots,slotOf,brushDay,dayKey,claimed,claim,loadLog,saveLog,exportLog,importLog,streak,month,sets,treasures,badgeList,feed,dirty,MAX_SHIELDS} from './rewards.mjs';
import {createCloud,keyPage} from './cloud.mjs';
import {cat} from './cat.mjs';
import {clothes,furs,scenes,sceneFile,foods,can,wearPicture} from './closet.mjs';
import {treasure,picture,paints,tiers,hyphenate} from './treasures.mjs';
import {sound,wake,music,chime,say,speaks,meow,crunch,hush} from './sound.mjs';

const $=id=>document.getElementById(id),bluetooth=navigator.bluetooth;
const clock=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
let log=null,remembered=null,stop=()=>{};
document.body.insertAdjacentHTML('beforeend',paints);
const derpy=cat($('cat'));
const any=list=>list[Math.floor(Math.random()*list.length)];
const cheers=['Szuper, csak így tovább!','Hű, de habos! Nagyon ügyes vagy!','Csikiz a fogkefe! Hihihi!','Érzem, ahogy fénylik a fogam!','Körbe-körbe, szép lassan!','A hátsó fogakat se hagyd ki!','Mi vagyunk a legjobb csapat!'];
const chatter=()=>slotOf()==='reggel'
 ?['Jó reggelt! Hol a fogkefém?','Miau! Ma is ragyogni fogunk!','Szép napunk lesz, érzem a bajszomon!','Hihihi, ez csikis!','Mit reggelizünk?']
 :['Jó estét! Mossunk fogat alvás előtt!','Ásítok egy nagyot, de előbb a fogkefe!','Tiszta foggal szebbet álmodom!','Hihihi, ez csikis!','Mesélsz valamit, amíg mosakszunk?'];
sound.talking=on=>$('cat').classList.toggle('talk',on);
$('cat').onclick=()=>{
 if(document.body.className)return;
 wake();derpy.chew();
 if(speaks()===false){meow();tell('Derpy most csak nyávog. A telefon beállításaiban a „Szövegfelolvasás” résznél töltsd le a magyar hangot, és beszélni is fog!');return;}
 const words=any(chatter());meow();tell(words);setTimeout(()=>say(words),850);
};

function el(tag,text,parent){const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;}
function button(text,action,main=false){const b=el('button',text,$('actions'));b.onclick=action;if(main)b.className='main';return b;}
function tell(text,aloud=false){$('line').textContent=text;if(aloud)say(text);}
function battery(value){$('battery').hidden=!(value<=15);$('battery').textContent=`🪫 A fogkefe merül (${value}%). Fogmosás után tedd a töltőre!`;}

const months=['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'];
let view=new Date(),current='calendar';
const look=()=>{derpy.dress(log.wear);derpy.spray(log.fur);derpy.paint({dirty:dirty(log)});$('scene').style.backgroundImage=`url("${sceneFile(log.scene,slotOf())}")`;};
function change(next){if(store(next)){look();rewards();}}
let corner='food';
const corners={
 food:['🍎','Etetés'],clothes:['👒','Ruhák',clothes,wearPicture],furs:['🎨','Spray',furs,can],scenes:['🖼️','Háttér',scenes]
};
function openCorner(id){current='derpy';corner=id;rewards();scrollTo({top:0,behavior:'smooth'});}
function fly(from,icon){
 const a=from.getBoundingClientRect(),b=$('cat').getBoundingClientRect(),n=el('div',icon,document.body);n.className='snack';
 n.style.left=a.left+a.width/2+'px';n.style.top=a.top+a.height/2+'px';
 n.style.setProperty('--x',b.left+b.width/2-a.left-a.width/2+'px');n.style.setProperty('--y',b.top+b.height*.62-a.top-a.height/2+'px');
 setTimeout(()=>{n.remove();derpy.chew();derpy.paint({dirty:dirty(log)});},650);
}
const tabs={
 derpy:['😺','Derpy',box=>{
  const nav=el('div','',box);nav.className='corners';
  for(const [id,[icon,title]] of Object.entries(corners)){const b=el('button','',nav);el('span',icon,b);el('small',title,b);b.setAttribute('aria-pressed',String(corner===id));b.onclick=()=>{corner=id;rewards();};}
  const [,,list,art]=corners[corner],info=el('p','',box),grid=el('div','',box);grid.className='shelf';grid.dataset.corner=corner;info.setAttribute('role','status');
  const card=(title,open,on,action)=>{const b=el('button','',grid);b.disabled=!open;b.className=open?'':'locked';if(on!==null)b.setAttribute('aria-pressed',String(on));const pic=el('span','',b);el('strong',hyphenate(title),b);b.onclick=()=>action(b);return pic;};
  if(corner==='food'){
   const say1=log.snacked?'Nyam-nyam! Derpy fogai maszatosak lettek. Mossuk meg!':'Koppints egy falatra, és Derpy megeszi!';info.textContent=say1;
   for(const f of [...foods].sort((a,b)=>(log.food[b.id]>0)-(log.food[a.id]>0))){
    const n=log.food[f.id]??0,pic=card(f.title,n>0,null,b=>{wake();const from=b.querySelector('span');const next=feed(log,f.id);if(!store(next))return;fly(from,f.icon);crunch();setTimeout(()=>say(any([`${f.title}! Ez a kedvencem!`,'Nyam-nyam, de finom!','Hamm! Kérek még!'])),1500);rewards();});
    pic.textContent=f.icon;el('i',n,pic.parentNode);
   }
   return;
  }
  info.textContent=`${list.filter(x=>log.owned.includes(x.id)).length} / ${list.length}`+(list.every(x=>log.owned.includes(x.id))?' · mind megvan! 🎉':' · a többit fogmosással nyered');
  if(corner==='clothes'){const pic=card('Mindent le',Object.keys(log.wear).length>0,null,()=>change({...log,wear:{}}));pic.textContent='🧺';}
  for(const x of [...list].sort((a,b)=>log.owned.includes(b.id)-log.owned.includes(a.id))){
   const on=corner==='clothes'?log.wear[x.slot]===x.id:corner==='furs'?log.fur===x.id:log.scene===x.id;
   const pic=card(x.title,log.owned.includes(x.id),on,()=>{
    wake();chime();
    if(corner==='clothes'){const wear={...log.wear};if(on)delete wear[x.slot];else wear[x.slot]=x.id;change({...log,wear});if(!on)say(any(['Na, hogy áll?','Hű, de csinos vagyok!','Ebben megyek a bálba!']));}
    else if(corner==='furs'){puff();change({...log,fur:x.id});say(any(['Hűha, új bundám van!','Nézd, milyen színes vagyok!']));}
    else change({...log,scene:x.id});
   });
   if(art)pic.innerHTML=art(x.id);else pic.style.backgroundImage=`url("${sceneFile(x.id,slotOf())}")`;
  }
 }],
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
  el('p','☀️ + 🌙 = teljes nap. Délután 2-ig reggelnek számít, utána estének. Hét teljes nap után pajzsot kapsz, amely megvéd egy kimaradt napot.',box).className='hint';
 }],
 treasures:['🎁','Kincsek',box=>{
  el('p',`${Object.keys(log.items).length} / ${treasures.length} kincs · ✨ ${Object.values(log.items).filter(n=>n===2).length} arany`,box);
  el('p',`Reggel és este is jár egy új kincs, ha végigmossátok a két percet. ${claimed(log)?'A következő: '+(slotOf()==='reggel'?'ma este.':'holnap reggel.'):'A következőt már most megszerezhetitek!'}`,box).className='hint';
  for(const set of sets){
   const have=set.items.filter(i=>log.items[i]).length;
   el('h2',set.title+(have===set.items.length?' ✅':` · ${have} / ${set.items.length}`),box);
   const row=el('div','',box);row.className='album';
   for(const id of set.items){
    const n=log.items[id],t=treasure(id),card=el('article','',row);card.className=t.tier+(n===2?' gold':n?'':' locked');
    card.innerHTML=picture(id);el('strong',hyphenate(t.title),card);el('small',n===2?'✨ Arany':n?tiers[t.tier]:'Még rejtőzik',card);
   }
  }
 }],
 badges:['🏅','Érmek',box=>{
  const s=streak(log),grid=el('div','',box);grid.className='badges';
  for(const b of badgeList){
   const have=log.badges.includes(b.id),card=el('article','',grid);card.className=have?'have':'';
   el('b',b.icon,card);el('strong',b.title,card);el('small',have?'Megvan!':Math.min(b.goal,b.value(log,s))+' / '+b.goal,card);
  }
 }],
 save:['💾','Mentés',box=>{
  cloudBox(box);el('h2','📱 Mentés fájlba',box);
  el('p','Minden fogmosás után magától ment ezen a telefonon.',box);
  let last=null;try{last=localStorage.getItem('fogmosas.letoltve');}catch{}
  const grid=el('div','',box);grid.className='clothes';
  const down=el('button','⬇️ Mentés letöltése',grid);
  down.onclick=()=>{
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([exportLog(log)],{type:'application/json'}));
   a.href=url;a.download='derpy-mentes-'+dayKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
   try{localStorage.setItem('fogmosas.letoltve',dayKey());}catch{}rewards();
  };
  const label=el('label','⬆️ Visszatöltés fájlból',grid),input=el('input','',label);input.type='file';input.accept='.json,application/json';
  const info=el('p',last?'Utoljára letöltve: '+last:'Még nem töltöttél le mentést.',box);info.setAttribute('role','status');
  input.onchange=async()=>{
   box.querySelector('.confirm')?.remove();
   let incoming;try{incoming=importLog(await input.files[0].text());}catch{info.textContent='Ez a fájl nem Derpy mentése, vagy megsérült. A mostani állás megmaradt.';return;}
   info.textContent=`A fájlban ${incoming.total} fogmosás van, a telefonon most ${log.total}.`;
   const b=el('button','Igen, a fájlt töltsd vissza',box);b.className='confirm';
   b.onclick=()=>{if(store(incoming))home();};
  };
  el('p','A böngésző adatainak törlésével vagy új telefonnál a helyi mentés elvész. Havonta egyszer töltsd le!',box).className='hint';
 }]
};
function puff(){const n=el('div','',$('cat'));n.className='puff';setTimeout(()=>n.remove(),900);}
function rewards(){
 document.body.dataset.tab=current;
 const s=streak(log),done=log.days[brushDay()]??[];
 $('flame').textContent='🔥 '+s.days;$('flame').setAttribute('aria-label',s.days+' napos sorozat');
 $('today').replaceChildren();
 for(const slot of slots){const n=el('span',(slot==='reggel'?'☀️ Reggel':'🌙 Este')+(done.includes(slot)?' ✅':''),$('today'));n.className=done.includes(slot)?'ok':'';}
 const shelf=$('tab').querySelector('.shelf'),kept=shelf?.dataset.corner===corner?shelf.scrollLeft:0;
 $('tabs').replaceChildren();$('tab').replaceChildren();
 for(const [id,[icon,title]] of Object.entries(tabs)){
  const b=el('button','',$('tabs'));el('span',icon,b);el('small',title,b);b.dataset.id=id;b.setAttribute('aria-pressed',String(id===current));b.onclick=()=>{if(id==='derpy')openCorner(corner);else{current=id;view=new Date();rewards();}};
 }
 tabs[current][2]($('tab'));warn();
 if(current==='derpy'){$('tab').querySelector('.shelf').scrollLeft=kept;const b=el('button','🪥 Irány fogat mosni!',$('tab'));b.className='back';b.onclick=()=>{current='calendar';home();scrollTo({top:0});};}
}
// Fogmosás után azonnal, játék közben fél percenként egyszer ment a GitHubra, ha be van kapcsolva.
const cloud=createCloud({storage:localStorage,request:(...a)=>fetch(...a),getLog:()=>log,setLog:next=>{if(!store(next))return false;if(!document.body.className&&!play.session)home();return true;},
 onChange(){if(log&&current==='save'&&!document.body.className)rewards();else if(log)warn();}});
const cloudWords={waiting:'Mentés folyamatban…',offline:'Most nincs kapcsolat a GitHubbal. Amint lesz, magától folytatja.',token:'⚠️ A GitHub-kulcs lejárt vagy hibás. Kapcsold ki, és készíts újat!',access:'⚠️ A kulcs nem írhat ebbe a tárolóba. Kapcsold ki, és készíts újat!'};
function warn(){const b=$('tabs').querySelector('[data-id=save] span');if(b)b.textContent=['token','access','conflict'].includes(cloud.state)?'⚠️':'💾';}
function cloudBox(box){
 el('h2','☁️ Automatikus mentés a GitHubra',box);
 const info=el('p','',box),row=el('div','',box);row.className='clothes';info.setAttribute('role','status');
 if(cloud.state==='off'){
  info.textContent='Szülőknek: egyszer kell beállítani, utána minden fogmosás magától felkerül a saját, privát tárolódba.';
  const owner=location.hostname.endsWith('.github.io')?location.hostname.split('.')[0]+'/':'',form=el('div','',box);form.className='cloud';
  const field=(title,value,type)=>{const l=el('label',title,form),i=el('input','',l);i.type=type;i.value=value;i.autocomplete='off';i.spellcheck=false;i.autocapitalize='off';return i;};
  const repo=field('Privát tároló',owner+'toothbrush','text');
  const steps=el('ol','',form);
  for(const t of ['Nyisd meg a lenti hivatkozást, és jelentkezz be.','A „Repository access” résznél válaszd: Only select repositories, és jelöld be a fenti tárolót.','Alul: Generate token, majd másold ki a kulcsot.','Illeszd be a kulcsot az alsó mezőbe, és koppints a Bekapcsolásra.'])el('li',t,steps);
  const link=el('a','🔑 Kulcs készítése a GitHubon',form);link.target='_blank';link.rel='noopener noreferrer';link.href=keyPage(repo.value);repo.oninput=()=>{link.href=keyPage(repo.value);};
  const token=field('GitHub-kulcs','','password');
  const on=el('button','Bekapcsolás',form);on.className='confirm';
  on.onclick=async()=>{
   on.disabled=true;info.textContent='Ellenőrzöm a kulcsot…';
   try{await cloud.connect(repo.value,token.value);}
   catch(error){on.disabled=false;info.textContent={input:'A tároló neve vagy a kulcs hiányos. Másold be újra a teljes kulcsot!',public:'Ez a tároló nyilvános, ezért nem mentek bele. Válassz privátot!',token:'A GitHub nem fogadta el a kulcsot. Másold be újra!',offline:'Most nem érem el a GitHubot. Próbáld újra később!'}[error.kind]??'A kulcs nem éri el ezt a tárolót. A készítésénél jelöld be, és legyen „Contents: Read and write” joga!';}
  };
  return;
 }
 if(cloud.state==='conflict'){
  info.textContent=`A GitHubon egy másik állás van${cloud.remoteTotal===null?', de nem olvasható':` (${cloud.remoteTotal} fogmosás)`}, ezen a telefonon ${log.total} fogmosás. Melyik maradjon?`;
  if(cloud.remoteTotal!==null)el('button','☁️ A GitHubon lévő',row).onclick=()=>cloud.resolve(true);
  el('button','📱 Ez a telefon',row).onclick=()=>cloud.resolve(false);
 }else{
  info.textContent=cloud.state==='ok'?`✅ Bekapcsolva · utoljára: ${new Date(cloud.at).toLocaleString('hu-HU',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}`:cloudWords[cloud.state];
  if(cloud.state!=='token'&&cloud.state!=='access')el('button','Mentés most',row).onclick=()=>cloud.sync();
 }
 const off=el('button','Kikapcsolás',row);off.onclick=()=>{if(off.dataset.sure)cloud.disconnect();else{off.dataset.sure='1';off.textContent='Biztosan kikapcsolod?';}};
}
function store(next){
 try{saveLog(localStorage,next);const brushed=next.total!==log?.total;log=next;cloud.later(brushed?500:30000);return true;}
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
 button('😺 Etetés, öltöztetés',()=>{wake();openCorner(corner);});
}
function home(){
 stop();stop=()=>{};hush();document.body.className='';battery(100);$('gift').hidden=true;view=new Date();
 $('cat').style.setProperty('--share','0%');look();$('time').textContent='0:00';
 tell(claimed(log)?log.snacked?'Derpy megint evett! Mossuk meg a fogát?':'Ragyognak Derpy fogai! Játssz vele, vagy mossatok újra!':'Derpy mindenféle finomságot evett. Mossatok fogat együtt!');
 choices();rewards();
}
function finish(){
 const prize=claim(log);
 if(!store(prize.log)){choices();return;}
 document.body.className='done';hush();derpy.paint({share:1,done:true});chime(true);$('cat').style.setProperty('--share','100%');confetti();$('actions').replaceChildren();
 if(!prize.fresh){tell(`Ragyog a mosolyod! ${slotOf()==='reggel'?'Este':'Holnap reggel'} új ajándék vár.`);say('Ragyog a mosolyod!');button('✨ Kész',home,true);rewards();return;}
 // A jutalom már el van mentve, a doboz csak a meglepetés.
 tell('Ragyog a mosolyod! Ajándékod érkezett!',true);
 $('gift').hidden=false;$('gift').className='';$('gift').textContent='🎁';
 button('🎁 Kinyitom!',()=>{
  wake();chime(true);meow();$('actions').replaceChildren();
  if(prize.item)$('gift').innerHTML=picture(prize.item);else $('gift').textContent='🎉';$('gift').className='open'+(prize.gold?' gold':'');
  const lines=[prize.item?`${prize.gold?'Aranykincs':'Új kincs'}: ${treasure(prize.item).title}! (${tiers[treasure(prize.item).tier]})`:'Az egész gyűjtemény arany!'];
  if(prize.fullDay)lines.push(`Teljes nap! 🔥 ${prize.streak.days} napos sorozat.`);
  for(const b of prize.badges)lines.push(`Új érem: ${b.icon} ${b.title}!`);
  const kind=Object.entries(corners).find(([,[,,list]])=>list?.some(x=>x.id===prize.extra)),thing=kind?.[1][2].find(x=>x.id===prize.extra);
  if(thing)lines.push(`${{clothes:'Új ruha',furs:'Új spray',scenes:'Új háttér'}[kind[0]]} Derpynek: ${thing.title}!`);
  lines.push('Két falat: '+prize.snacks.map(f=>f.icon+' '+f.title).join(', ')+'.');
  tell(lines.join('\n'));say(lines.join(' ').replace(/\p{Extended_Pictographic}/gu,''));
  button('✨ Kész',()=>{current=prize.badges.length?'badges':prize.fullDay?'calendar':'treasures';home();},true);
  button(thing?'😺 Kipróbálom!':'😺 Megetetem!',()=>{const to=kind?.[0]??'food';home();openCorner(to);});rewards();
 },true);
}
async function play(useBrush){
 stop();hush();sound.evening=slotOf()==='este';$('actions').replaceChildren();
 navigator.storage?.persist?.().catch(()=>{});
 const session=play.session??=createBrushSession();
 let closed=false,link=null,timer=null,lock=null,zone=-1,was=false,cheered=-1;
 stop=()=>{if(closed)return;closed=true;clearInterval(timer);link?.close();lock?.release().catch(()=>{});};
 const mine=stop;
 const show=()=>{
  const v=session.view;derpy.paint({...v,dirty:dirty(log)});$('cat').style.setProperty('--share',v.share*100+'%');$('time').textContent=clock(v.seconds);
  if(v.done){$('time').textContent=clock(v.goal);mine();play.session=null;finish();return;}
  if(v.running&&(!was||v.zone!==zone)){if(zone>=0&&v.zone>zone)chime();zone=v.zone;tell(zones[zone],true);}
  else if(v.running&&v.seconds%30>=14&&cheered!==v.zone){cheered=v.zone;say(any(cheers));}
  else if(was&&!v.running)tell('Derpy megvár. Folytassuk, ha készen állsz!',true);
  if(was!==v.running){music(v.running,v.seconds);document.body.className=v.running?'playing':'';}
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
 tell('Derpy keresi a fogkefét…');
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
 if(sound.on){wake();if(document.body.className==='playing')music(true);}else hush();
};
// Ha a lap estig nyitva marad, visszatéréskor is a helyes napszak látszik.
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&log&&!document.body.className&&!play.session){look();rewards();}if(log&&(document.hidden?cloud.state==='ok':cloud.state==='offline'))cloud.sync();});
addEventListener('online',()=>{if(cloud.state==='offline')cloud.sync();});
try{if(localStorage.getItem('fogmosas.hang')==='0')$('sound').click();}catch{}
try{log=loadLog(localStorage);home();cloud.later(300);}
catch{tell('A fogmosásnapló nem olvasható, ezért nem írtuk felül. Kérj segítséget egy felnőttől!');}
