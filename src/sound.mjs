// Saját, helyben képzett dallam és a telefon beépített magyar hangja. Hangfájl nincs.
let ctx,timer=null,next=0,step=0;
export const sound={on:true};
const tune=[60,64,67,72,69,67,64,67,62,65,69,74,72,69,67,64,60,64,67,72,76,74,72,69,67,72,71,67,64,62,64,60];
function note(pitch,at,length,level,type='triangle'){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=440*2**((pitch-69)/12);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+length);
 o.connect(g).connect(ctx.destination);o.start(at);o.stop(at+length+.02);
}
export function wake(){try{ctx??=new AudioContext();ctx.resume();}catch{/* Hang nélkül is játszható. */}}
export function music(on){
 if(!on||!sound.on||!ctx){clearInterval(timer);timer=null;return;}
 if(timer!==null)return;
 next=ctx.currentTime+.05;
 timer=setInterval(()=>{
  if(next<ctx.currentTime)next=ctx.currentTime+.05;
  while(next<ctx.currentTime+.3){note(tune[step%tune.length],next,.26,.07);if(step%4===0)note(tune[step%tune.length]-24,next,.5,.09,'sine');step++;next+=.25;}
 },100);
}
export function chime(big=false){if(!sound.on||!ctx)return;(big?[60,64,67,72,76,79,84]:[72,79]).forEach((n,i)=>note(n,ctx.currentTime+.03+i*.11,.4,.14));}
export function meow(){
 if(!sound.on||!ctx)return;
 const t=ctx.currentTime+.05,o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();
 o.type='sawtooth';o.frequency.setValueAtTime(430,t);o.frequency.linearRampToValueAtTime(760,t+.2);o.frequency.linearRampToValueAtTime(390,t+.75);
 f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1900,t+.25);f.frequency.linearRampToValueAtTime(600,t+.75);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.8);
 o.connect(f).connect(g).connect(ctx.destination);o.start(t);o.stop(t+.85);
}
export function crunch(){if(!sound.on||!ctx)return;[.65,.85,1.05,1.25].forEach((d,i)=>{note(38+i%2*3,ctx.currentTime+d,.09,.3,'square');note(62-i,ctx.currentTime+d+.03,.06,.1,'sawtooth');});}
export function say(text){
 if(!sound.on||!globalThis.speechSynthesis)return;
 const voice=speechSynthesis.getVoices().find(v=>/^hu/i.test(v.lang));
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='hu-HU';if(voice)u.voice=voice;u.pitch=1.2;speechSynthesis.speak(u);
}
export function hush(){music(false);globalThis.speechSynthesis?.cancel();}
