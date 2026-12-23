import test from 'node:test';
import assert from 'node:assert/strict';
import {createCloud,CLOUD_KEY,keyPage} from '../src/cloud.mjs';
import {emptyLog,claim,exportLog,importLog} from '../src/rewards.mjs';
const TOKEN='github_pat_'+'a'.repeat(30),later=n=>new Date(2026,0,1+n,7);
const memory=()=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
function github({isPrivate=true}={}){
 const g={file:null,sha:0,puts:[],status:0,down:false,isPrivate};
 g.request=async(url,o)=>{
  if(g.down)throw new TypeError('net');
  assert.equal(o.headers.Authorization,'Bearer '+TOKEN);assert.ok(url.startsWith('https://api.github.com/repos/anya/fogkefe'));
  const reply=(status,body)=>({status,ok:status<300,headers:new Headers(),json:async()=>body});
  if(g.status)return reply(g.status,{});
  if(url.endsWith('/fogkefe'))return reply(200,{private:g.isPrivate});
  if(o.method==='PUT'){const b=JSON.parse(o.body);if((b.sha??null)!==(g.file?.sha??null))return reply(409,{});g.puts.push(b.message);g.file={sha:'s'+(++g.sha),content:b.content};return reply(200,{content:{sha:g.file.sha}});}
  return g.file?reply(200,{sha:g.file.sha,content:g.file.content.replace(/(.{60})/g,'$1\n')}):reply(404,{});
 };
 return g;
}
function phone(g,log=emptyLog(),storage=memory()){const p={log,storage};p.cloud=createCloud({storage,request:g.request,getLog:()=>p.log,setLog:l=>{p.log=l;return true;}});return p;}
test('saves to a private repository, only when something changed, and never leaks the key',async()=>{
 const g=github(),p=phone(g);await p.cloud.sync();assert.equal(p.cloud.state,'off');
 await p.cloud.connect(' anya/fogkefe ',TOKEN+'\n');assert.equal(p.cloud.state,'ok');assert.equal(g.puts.length,1);
 await p.cloud.sync();assert.equal(g.puts.length,1);
 p.log=claim(p.log,later(0)).log;await p.cloud.sync();assert.equal(g.puts.at(-1),'Derpy mentés · 1 fogmosás');
 const text=Buffer.from(g.file.content,'base64').toString('utf8');assert.deepEqual(importLog(text),p.log);assert.ok(!text.includes(TOKEN)&&!exportLog(p.log).includes(TOKEN));
 const reopened=phone(g,p.log,p.storage);await reopened.cloud.sync();assert.equal(reopened.cloud.state,'ok');assert.equal(g.puts.length,2);
 p.cloud.disconnect();assert.equal(p.storage.m.has(CLOUD_KEY),false);
});
test('refuses public repositories and bad keys',async()=>{
 const g=github({isPrivate:false}),p=phone(g);await assert.rejects(p.cloud.connect('anya/fogkefe',TOKEN),{kind:'public'});assert.equal(g.file,null);assert.equal(p.cloud.state,'off');assert.equal(p.storage.m.size,0);
 await assert.rejects(p.cloud.connect('fogkefe',TOKEN),{kind:'input'});await assert.rejects(p.cloud.connect('anya/fogkefe','x'),{kind:'input'});
 g.status=401;await assert.rejects(p.cloud.connect('anya/fogkefe',TOKEN),{kind:'token'});
});
test('a new phone asks before anything is overwritten',async()=>{
 const g=github(),old=phone(g,claim(emptyLog(),later(0)).log);await old.cloud.connect('anya/fogkefe',TOKEN);const puts=g.puts.length;
 const fresh=phone(g);await fresh.cloud.connect('anya/fogkefe',TOKEN);assert.equal(fresh.cloud.state,'conflict');assert.equal(fresh.cloud.remoteTotal,1);assert.equal(g.puts.length,puts);
 await fresh.cloud.resolve(true);assert.deepEqual(fresh.log,old.log);assert.equal(fresh.cloud.state,'ok');
 fresh.log=claim(fresh.log,later(1)).log;await fresh.cloud.sync();assert.equal(g.puts.length,puts+1);
 old.log=claim(old.log,later(2)).log;await old.cloud.sync();assert.equal(old.cloud.state,'conflict');assert.equal(g.puts.length,puts+1);
 await old.cloud.resolve(false);assert.equal(old.cloud.state,'ok');assert.deepEqual(importLog(Buffer.from(g.file.content,'base64').toString('utf8')),old.log);
});
test('without network it waits and catches up; an expired key is reported',async()=>{
 const g=github(),p=phone(g);await p.cloud.connect('anya/fogkefe',TOKEN);g.down=true;p.log=claim(p.log,later(0)).log;await p.cloud.sync();assert.equal(p.cloud.state,'offline');
 g.down=false;await p.cloud.sync();assert.equal(p.cloud.state,'ok');assert.equal(g.puts.length,2);
 g.status=401;p.log=claim(p.log,later(1)).log;await p.cloud.sync();assert.equal(p.cloud.state,'token');
 assert.match(keyPage('anya/fogkefe'),/contents=write/);
});
