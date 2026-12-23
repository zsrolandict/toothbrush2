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
export function say(text){
 if(!sound.on||!globalThis.speechSynthesis)return;
 const voice=speechSynthesis.getVoices().find(v=>/^hu/i.test(v.lang));
 speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='hu-HU';if(voice)u.voice=voice;u.pitch=1.2;speechSynthesis.speak(u);
}
export function hush(){music(false);globalThis.speechSynthesis?.cancel();}
