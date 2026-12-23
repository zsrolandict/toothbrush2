// Lejátssza a saját szerzeményt Chromiumban, és mp3-at készít belőle (Playwright és ffmpeg kell hozzá).
const {chromium}=require('playwright'),fs=require('fs'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');
const RATE=44100,TAIL=4,root=path.join(__dirname,'..');
(async()=>{
 const browser=await chromium.launch(),jobs=[false,true].flatMap(evening=>[0,1,2,3].map(zone=>({evening,zone}))),mix={false:new Float32Array(RATE*2*(120+TAIL)),true:new Float32Array(RATE*2*(120+TAIL))};
 const work=async()=>{
  const page=await browser.newPage();
  await page.route('https://zene.test/**',r=>r.fulfill(r.request().url().endsWith('.mjs')?{contentType:'text/javascript',body:fs.readFileSync(path.join(__dirname,'zenekar.mjs'))}:{contentType:'text/html',body:'zene'}));
  await page.goto('https://zene.test/');
  for(let job;(job=jobs.shift());){
   const b64=await page.evaluate(async({evening,zone,RATE,TAIL})=>{
    const {createBand,stepTime,barsOf}=await import('/zenekar.mjs'),ctx=new OfflineAudioContext(2,RATE*(30+TAIL),RATE),band=createBand(ctx,ctx.destination),steps=barsOf(evening)*16;
    for(let i=0;i<steps;i++)band.step(zone*steps+i,i*stepTime(evening),evening);
    const audio=await ctx.startRendering(),l=audio.getChannelData(0),r=audio.getChannelData(1),both=new Float32Array(l.length*2);
    for(let i=0;i<l.length;i++){both[i*2]=l[i];both[i*2+1]=r[i];}
    const bytes=new Uint8Array(both.buffer);let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s);
   },{...job,RATE,TAIL});
   const raw=Buffer.from(b64,'base64'),part=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),start=job.zone*30*RATE*2;
   for(let i=0;i<part.length;i++)mix[job.evening][start+i]+=part[i];
  }
 };
 await Promise.all(Array.from({length:Math.min(4,os.cpus().length)},work));await browser.close();
 for(const [evening,name] of [[false,'reggel'],[true,'este']]){
  let power=0;for(const v of mix[evening])power+=v*v;
  const gain=10**((evening?-21:-17)/20)/Math.sqrt(power/(RATE*240));
  const file=path.join(os.tmpdir(),'derpy-'+name+'.f32');fs.writeFileSync(file,Buffer.from(mix[evening].buffer));
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',String(RATE),'-ac','2','-i',file,'-af',`volume=${gain},alimiter=limit=0.84:attack=4:release=80:level=0,afade=t=out:st=122:d=2`,'-ar',String(RATE),'-b:a','112k',path.join(root,'assets/zene',name+'.mp3')]);fs.unlinkSync(file);
 }
})();
