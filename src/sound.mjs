// Zene (saját szerzemény, lásd tools/zenekar.mjs), hangjelek és a telefon beépített magyar beszédhangja.
let ctx,level,player,fading,line=0;
export const sound={on:true,evening:false,talking(){}};
export function wake(){
 try{
  ctx??=new AudioContext();ctx.resume();
  if(!player){player=new Audio();player.loop=true;level=ctx.createGain();level.connect(ctx.destination);ctx.createMediaElementSource(player).connect(level);}
 }catch{/* Hang nélkül is játszható. */}
}
const volume=(to,time=.08)=>{if(!level)return;level.gain.cancelScheduledValues(ctx.currentTime);level.gain.setTargetAtTime(to,ctx.currentTime,time);};
let playing=false;
// A szám a fogmosás idejét követi, így a váltások a negyedekre esnek.
export function music(on,seconds=null){
 clearTimeout(fading);if(!player||!level)return;
 playing=on&&sound.on;
 if(!playing){volume(0,.25);fading=setTimeout(()=>player.pause(),900);return;}
 const file=`assets/zene/${sound.evening?'este':'reggel'}.mp3`;
 if(!player.src.endsWith(file))player.src=file;
 if(seconds!==null&&Math.abs(player.currentTime-seconds%120)>1.5)player.currentTime=seconds%120;
 volume(1);player.play().catch(()=>{});
}
function tone(at,f,length,loud,type='sine'){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(loud,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+length);
 o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+length+.03);
}
export function chime(big=false){
 if(!sound.on||!ctx)return;
 (big?[60,64,67,72,76,79,84]:[72,79]).forEach((n,i)=>{const at=ctx.currentTime+.03+i*.1,f=440*2**((n-69)/12),d=big?1.5:.8;tone(at,f,d,.16);tone(at,f*3,d*.45,.045);tone(at,f*5.4,d*.18,.016);});
}
export function meow(){
 if(!sound.on||!ctx)return;
 const t=ctx.currentTime+.05,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 o.type='sawtooth';o.frequency.setValueAtTime(430,t);o.frequency.linearRampToValueAtTime(760,t+.2);o.frequency.linearRampToValueAtTime(390,t+.75);
 f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1900,t+.25);f.frequency.linearRampToValueAtTime(600,t+.75);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.8);
 o.connect(f).connect(g).connect(ctx.destination);o.start(t);o.stop(t+.85);
}
export function crunch(){
 if(!sound.on||!ctx)return;
 const n=Math.floor(ctx.sampleRate*.09),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
 [.65,.85,1.05,1.25].forEach((wait,i)=>{const at=ctx.currentTime+wait,s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=b;f.type='bandpass';f.frequency.value=900+i%2*500;s.connect(f).connect(ctx.destination);s.start(at);tone(at,120-i*8,.07,.1,'triangle');});
}
const speech=globalThis.speechSynthesis;
// Van-e magyar hang: igaz, hamis, vagy null, amíg a telefon még nem árulta el.
export const speaks=()=>{if(!speech)return false;const all=speech.getVoices();return all.length?all.some(v=>/^hu/i.test(v.lang)):null;};
export function say(text){
 if(!sound.on||!speech||speaks()===false)return;
 const voice=speech.getVoices().find(v=>/^hu/i.test(v.lang)),u=new SpeechSynthesisUtterance(text),mine=++line;
 u.lang='hu-HU';if(voice)u.voice=voice;u.pitch=1.35;
 // Amíg Derpy beszél, a zene lehalkul.
 const quiet=()=>{if(mine!==line)return;if(playing)volume(1,.2);sound.talking(false);};
 u.onstart=()=>{if(mine!==line)return;if(playing)volume(.28);sound.talking(true);};u.onend=u.onerror=quiet;setTimeout(quiet,15000);
 speech.cancel();speech.speak(u);
}
export function hush(){line++;music(false);sound.talking(false);speech?.cancel();}
