// Saját szerzemény. Ebből készül az assets/zene két kétperces száma: node tools/zene.cjs
// 112-es és 80-as tempónál 14, illetve 10 ütem pontosan 30 másodperc, így a váltások a fogmosás negyedeire esnek.
const hz=n=>440*2**((n-69)/12);
const chords={C:[60,64,67],G:[59,62,67],Am:[57,60,64],F:[57,60,65],Em:[59,64,67],Fm7:[57,60,64,65],Em7:[55,59,62,64],Dm7:[57,60,62,65],Cm7:[55,59,60,64]};
const roots={C:48,G:43,Am:45,F:41,Em:40,Fm7:41,Em7:40,Dm7:38,Cm7:36};
// [ütemen belüli hely, hang, hossz]
const songs={
 day:{bpm:112,bars:14,a:{chords:['C','G','Am','F'],lead:[[[0,76,3],[3,79,3],[6,76,2],[8,72,4],[12,74,2],[14,76,2]],[[0,74,3],[3,71,3],[6,74,2],[8,67,6],[14,67,2]],[[0,72,3],[3,76,3],[6,72,2],[8,69,4],[12,71,2],[14,72,2]],[[0,69,3],[3,72,3],[6,74,2],[8,72,6]]]},
  b:{chords:['F','G','Em','Am'],lead:[[[0,81,4],[4,79,2],[6,77,2],[8,76,2],[10,77,2],[12,79,4]],[[0,79,4],[4,74,2],[6,76,2],[8,74,6]],[[0,79,4],[4,76,2],[6,74,2],[8,71,2],[10,74,2],[12,76,4]],[[0,76,3],[3,74,3],[6,72,2],[8,69,6],[14,71,2]]]}},
 night:{bpm:80,bars:10,a:{chords:['Fm7','Em7','Dm7','Cm7'],lead:[[[0,76,6],[6,77,2],[8,81,4],[12,79,4]],[[0,79,8],[8,76,4],[12,74,4]],[[0,74,6],[6,76,2],[8,77,4],[12,76,4]],[[0,72,10],[12,67,2],[14,71,2]]]},
  b:{chords:['Dm7','Em7','Fm7','Cm7'],lead:[[[0,77,6],[8,81,4],[12,84,4]],[[0,83,6],[6,79,2],[8,76,8]],[[0,81,4],[4,79,4],[8,77,4],[12,76,4]],[[0,79,8],[8,72,8]]]}}
};
export const barsOf=evening=>songs[evening?'night':'day'].bars;
export const stepTime=evening=>60/songs[evening?'night':'day'].bpm/4;
export function createBand(ctx,out){
 const gain=(v,to)=>{const g=ctx.createGain();g.gain.value=v;g.connect(to);return g;};
 const main=gain(.5,out),music=gain(1,main),pads=gain(1,music);
 const noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 const room=ctx.createConvolver(),tail=ctx.createBuffer(2,ctx.sampleRate*1.9,ctx.sampleRate);
 for(let c=0;c<2;c++){const d=tail.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;}
 room.buffer=tail;room.connect(gain(.34,music));
 const echo=ctx.createDelay(1),feed=gain(.32,echo);echo.delayTime.value=.39;echo.connect(feed);echo.connect(gain(.3,music));
 const env=(at,level,attack,length,to)=>{const g=ctx.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+length);g.connect(to);return g;};
 const osc=(type,f,at,length,to,cents=0)=>{const o=ctx.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=cents;o.connect(to);o.start(at);o.stop(at+length+.03);return o;};
 const low=(f,q,to)=>{const n=ctx.createBiquadFilter();n.type='lowpass';n.frequency.value=f;n.Q.value=q;n.connect(to);return n;};
 const hiss=(at,length,level,type,f,q=1)=>{const s=ctx.createBufferSource(),n=ctx.createBiquadFilter();s.buffer=noise;n.type=type;n.frequency.value=f;n.Q.value=q;s.connect(n).connect(env(at,level,.002,length,music));s.loop=true;s.start(at,Math.random()*.6);s.stop(at+length+.05);};
 const kick=at=>{const o=osc('sine',160,at,.3,env(at,.85,.003,.3,music));o.frequency.setValueAtTime(160,at);o.frequency.exponentialRampToValueAtTime(48,at+.13);pads.gain.setValueAtTime(.45,at);pads.gain.linearRampToValueAtTime(1,at+.26);};
 const clap=at=>{for(const d of [0,.012,.026])hiss(at+d,d===.026?.17:.03,.32,'bandpass',1700,.9);};
 const hat=(at,open)=>hiss(at,open?.16:.045,open?.13:.1,'highpass',8200);
 const bass=(at,n,length)=>{const e=env(at,.42,.008,length,music),f=low(620,3,e);osc('sawtooth',hz(n),at,length,f);osc('sine',hz(n),at,length,e);};
 const pluck=(at,n,level)=>{const e=env(at,level,.004,.34,music);e.connect(echo);const f=low(3400,2,e);f.frequency.setValueAtTime(3400,at);f.frequency.exponentialRampToValueAtTime(500,at+.25);osc('sawtooth',hz(n),at,.34,f,-6);osc('square',hz(n),at,.34,f,7);};
 const pad=(at,notes,length,level)=>{const g=ctx.createGain();g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(level,at+length*.3);g.gain.linearRampToValueAtTime(.0001,at+length*1.15);g.connect(pads);g.connect(room);const f=low(1100,.6,g);for(const n of notes)for(const c of [-9,9])osc('sawtooth',hz(n),at,length*1.15,f,c);};
 const lead=(at,n,length,level)=>{const e=env(at,level,.018,length+.12,music);e.connect(room);e.connect(echo);const f=low(2600,1,e);const a=osc('sawtooth',hz(n),at,length+.12,f,-5),b=osc('triangle',hz(n),at,length+.12,e,4);
  if(length>.3){const v=ctx.createOscillator(),d=ctx.createGain();v.frequency.value=5.6;d.gain.setValueAtTime(0,at);d.gain.linearRampToValueAtTime(12,at+length);v.connect(d);d.connect(a.detune);d.connect(b.detune);v.start(at);v.stop(at+length+.15);}};
 const bell=(at,n,level,length=1.4)=>{for(const [m,l,t] of [[1,1,1],[3,.28,.45],[5.4,.1,.18]]){const e=env(at,level*l,.004,length*t,music);e.connect(room);osc('sine',hz(n)*m,at,length*t,e);}};
 // i: tizenhatod a szám elejétől; minden negyed A, B, A' rész, a végén átvezetés.
 function step(i,at,evening){
  const song=songs[evening?'night':'day'],t=stepTime(evening),s=i%16,bar=Math.floor(i/16),zone=Math.floor(bar/song.bars),k=bar%song.bars;
  const turn=k>=song.bars-2,final=bar===song.bars*4-1,part=turn||(k>=4&&k<8)?song.b:song.a,here=turn?k-song.bars+2:k%4;
  const name=final?(evening?'Cm7':'C'):part.chords[here],notes=chords[name];
  if(final){
   if(s===0){pad(at,notes,t*16,.09);bass(at,roots[name],t*14);[0,4,7,12,16].forEach((d,j)=>bell(at+j*t*(evening?2:1),72+d,.16,2.4));if(!evening){kick(at);clap(at);}}
   return;
  }
  if(s===0)pad(at,notes,t*16,evening?.075:zone===0?.035:.055);
  for(const [where,n,length] of part.lead[here])if(where===s){
   if(evening){bell(at,n,.2,1.8);if(zone===1||zone===3)bell(at,n-12,.07,1.8);if(zone===3&&length>=4)bell(at+t*2,n+12,.045,1);}
   else if(zone===0&&k<8)bell(at,n,.2,.9);
   else if(zone===2&&k<4){pluck(at,n,.13);bell(at,n,.1,.8);}
   else{lead(at,n,length*t*.92,.13);if(zone===3||k>=8){const under=notes.map(x=>x+12).filter(x=>x<n).at(-1);if(under)lead(at,under,length*t*.92,.05);}if(zone===3)bell(at,n+12,.07,.7);}
  }
  if(evening){
   if(s%4===0||(zone>1&&s%4===2))bell(at,notes[(s/2+bar)%notes.length],s%4?.04:.075,1.2);
   if(s===0||s===10)bass(at,roots[name],t*7);
   if(zone&&s%4===2)hiss(at,.07,.03,'highpass',6500);
   return;
  }
  const intro=zone===0&&k<4,rest=zone===2&&k<4;
  if(!intro&&[0,3,6,8,11,14].includes(s))bass(at,roots[name]+(s===14?12:0),t*(s===0||s===8?2.6:1.8));
  if(intro&&s===0)bass(at,roots[name],t*12);
  if(s%2===0)pluck(at,notes[[0,2,1,2,0,1,2,1][s/2]]+12,intro?.075:.055);
  if(s%4===2&&!intro)hat(at,zone>0&&!rest);else if(!intro&&zone>0&&s%2===0)hat(at,false);
  if(rest){if(s===4||s===12)clap(at);}
  else if(!intro){if(s%4===0)kick(at);if((zone>0||k>=8)&&(s===4||s===12))clap(at);}
  // Átvezetés a következő negyedbe.
  if(k===song.bars-1){if(s>7&&s%2===0)clap(at);if(s>12)clap(at);if(s===0)for(let j=0;j<12;j++)hiss(at+j*t*1.3,t*1.6,.015+j*.006,'bandpass',900+j*500,1.5);}
  if(s===0&&k===0&&zone)hiss(at,1.6,.16,'highpass',4500);
 }
 return {step};
}
