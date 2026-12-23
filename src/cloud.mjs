// Automatikus mentés a szülő saját, privát GitHub-tárolójába. Csak bekapcsolás után működik.
// A kulcs ezen a telefonon marad, és a letölthető mentésbe sem kerül bele.
import {exportLog,importLog} from './rewards.mjs';
export const CLOUD_KEY='fogmosas.github',FILE='mentes/derpy.json';
export const keyPage=repo=>'https://github.com/settings/personal-access-tokens/new?'+new URLSearchParams({name:'Derpy mentes',description:'Csak a(z) '+repo+' tarolo: a fogmosos jatek mentese',expires_in:'366',contents:'write'});
const encode=text=>{let s='';for(const b of new TextEncoder().encode(text))s+=String.fromCharCode(b);return btoa(s);};
const decode=b64=>new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g,'')),c=>c.charCodeAt(0)));
const fail=kind=>Object.assign(new Error(kind),{kind});
export function createCloud({storage,request,getLog,setLog,onChange=()=>{}}){
 let config=null,state='off',remote=null,busy=false,again=false,timer=null;
 try{const c=JSON.parse(storage.getItem(CLOUD_KEY));if(typeof c?.repo==='string'&&typeof c.token==='string'){config=c;state='waiting';}}catch{/* Sérült beállítás: újra be kell kapcsolni. */}
 const keep=()=>storage.setItem(CLOUD_KEY,JSON.stringify(config));
 const show=next=>{state=next;onChange();};
 async function call(c,path='',options={}){
  let r;
  try{r=await request('https://api.github.com/repos/'+c.repo+path,{cache:'no-store',...options,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+c.token,'X-GitHub-Api-Version':'2022-11-28'}});}
  catch{throw fail('offline');}
  if(r.status===401)throw fail('token');
  if(r.status===403||r.status===429)throw fail(r.headers?.get?.('x-ratelimit-remaining')==='0'||r.status===429?'offline':'access');
  if(r.status>=500)throw fail('offline');
  return r;
 }
 async function read(){
  const r=await call(config,'/contents/'+FILE);
  if(r.status===404)return null;
  if(!r.ok)throw fail('access');
  const file=await r.json();return {sha:file.sha,text:decode(file.content)};
 }
 const saved=(sha,text)=>{config={...config,sha,sent:text,at:Date.now()};keep();remote=null;};
 async function round(){
  const mine=config,text=exportLog(getLog());
  if(text===config.sent)return 'ok';
  const there=await read();if(config!==mine)return state;
  if(there?.text===text){saved(there.sha,text);return 'ok';}
  // Más telefon is mentett ide, vagy ez a telefon új: a szülő dönt, melyik állás maradjon.
  if(there&&there.sha!==config.sha){remote=there;return 'conflict';}
  const r=await call(config,'/contents/'+FILE,{method:'PUT',body:JSON.stringify({message:`Derpy mentés · ${getLog().total} fogmosás`,content:encode(text),...(there?{sha:there.sha}:{})})});
  if(config!==mine)return state;
  if(r.status===409||r.status===422)throw fail('offline');
  if(!r.ok)throw fail('access');
  saved((await r.json()).content.sha,text);return 'ok';
 }
 async function sync(){
  clearTimeout(timer);timer=null;
  if(!config)return;
  if(busy){again=true;return;}
  busy=true;
  try{do{again=false;show(await round());}while(again&&state==='ok');}
  catch(error){if(config)show(error.kind??'access');}
  finally{busy=false;}
 }
 return {
  get state(){return state;},get repo(){return config?.repo??null;},get at(){return config?.at??null;},
  get remoteTotal(){try{return importLog(remote.text).total;}catch{return null;}},
  sync,
  later(ms){if(config&&state!=='conflict'){clearTimeout(timer);timer=setTimeout(sync,ms);}},
  async connect(repo,token){
   repo=repo.trim();token=token.trim();
   if(!/^[\w.-]+\/[\w.-]+$/.test(repo)||!/^\w{20,}$/.test(token))throw fail('input');
   const r=await call({repo,token});
   if(!r.ok)throw fail('access');
   if((await r.json()).private!==true)throw fail('public');
   config={repo,token,sha:null,sent:null,at:null};keep();await sync();
   if(state==='access'){const kind=state;this.disconnect();throw fail(kind);}
  },
  disconnect(){clearTimeout(timer);config=null;remote=null;storage.removeItem(CLOUD_KEY);show('off');},
  async resolve(useCloud){
   if(!remote)return;
   const there=remote;
   if(useCloud){const log=importLog(there.text);if(!setLog(log))return;config={...config,sha:there.sha,sent:exportLog(log),at:Date.now()};keep();remote=null;show('ok');}
   else{config={...config,sha:there.sha,sent:null};keep();remote=null;await sync();}
  }
 };
}
