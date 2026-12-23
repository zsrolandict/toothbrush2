// Derpy, a kék tigris. Eredeti rajz, a játékhoz készült: a bundát a program rajzolja szálanként.
import {clothes,furs,slotsOfBody} from './closet.mjs';
let seed=7;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join()+')';
function fur({coats,belly,pick,tiger}){
 seed=7;const tones=[...coats,belly].flatMap(([a,b])=>Array.from({length:9},(_,i)=>mix(a,b,i/8))),rows=tones.map(()=>'');
 // Világos szőr a száj körül, máshol a választott bunda mintája.
 const coat=(x,y)=>((x-200)/122)**2+((y-276)/92)**2<1||(tiger&&Math.abs(x-200)>88&&y>232)?coats.length:pick(x,y);
 const strand=(x,y,angle,length,width,tone)=>{
  const c=Math.cos(angle),n=Math.sin(angle),bend=(rnd()-.5)*length*.5,f=v=>v.toFixed(1);
  rows[coat(x,y)*9+Math.max(0,Math.min(8,tone))]+=`M${f(x-n*width)} ${f(y+c*width)}Q${f(x+c*length*.6-n*bend)} ${f(y+n*length*.6+c*bend)} ${f(x+c*length)} ${f(y+n*length)}Q${f(x+c*length*.5-n*bend)} ${f(y+n*length*.5+c*bend)} ${f(x+n*width)} ${f(y-c*width)}z`;
 };
 for(let ring=30;ring>=0;ring--){
  const r=ring/30;
  for(let k=0,count=16+ring*4;k<count;k++){
   const t=k/count*2*Math.PI+rnd()*.12,x=200+158*r*Math.cos(t),y=214+146*r*Math.sin(t),light=(x-130)*.0024+(y-90)*.0036;
   strand(x,y,t+(rnd()-.5)*.8+(Math.cos(t)>0?.3:-.3),16+rnd()*15,2.1+rnd()*1.6,Math.round(light*8.4+rnd()*2.4-.9));
  }
 }
 return rows.map((d,i)=>d&&`<path d="${d}" fill="${tones[i]}"/>`).join('');
}
const teeth=(y,h,low)=>Array.from({length:6},(_,i)=>`<path d="M${112+i*30} ${y}h26${!low&&(i===0||i===5)?`q0 ${h*.8} -13 ${h+13}q-13-13-13-${h+13}z`:`v${h-9}q0 9-9 9h-8q-9 0-9-9z`}" ${low?`transform="rotate(180 ${125+i*30} ${y+h/2})"`:''} fill="url(#enamel)" stroke="#d8cbe8" stroke-width="1.5"/>`).join('');
// Az egyik szem ide, a másik oda néz.
const eye=(x,y,r,px,py)=>`<g><circle cx="${x}" cy="${y+3}" r="${r+3}" fill="#2d0f63" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#white)"/><g class="pupils"><circle cx="${x+px}" cy="${y+py}" r="18" fill="url(#iris)"/><circle cx="${x+px}" cy="${y+py}" r="10" fill="#0d0524"/><circle cx="${x+px-6}" cy="${y+py-7}" r="5.5" fill="#fff"/><circle cx="${x+px+6}" cy="${y+py+7}" r="2.5" fill="#fff" opacity=".85"/></g></g>`;
const ear='<g transform="rotate(-24 90 100)"><path d="M46 128Q36 44 90 40Q144 44 134 128z" class="ear"/><path d="M46 128Q36 44 90 40Q144 44 134 128" class="rim" fill="none" stroke-width="8" stroke-dasharray="9 5"/><path d="M58 62q14-16 32-16q18 0 32 16" class="mark" fill="none" stroke-width="13" stroke-linecap="round"/><path d="M62 128Q56 70 90 68Q124 70 118 128z" fill="url(#earpink)"/><path d="M78 112q-2-18 4-28M94 110q-2-18 4-30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8" fill="none"/></g>';
// Kihegyesedő, kunkorodó tigriscsíkok; a másik oldal tükörkép.
const half='<path d="M176 74q-14 14-8 38q12-12 18-34zM146 82q-24 6-32 26q20 0 38-16zM66 150q22 0 34 18q-22 6-40-2zM48 192q26-4 44 14q-24 10-46 2zM44 236q22-12 40-2q-14 18-38 18zM54 284q14-16 32-10q-8 20-26 26z"/><path d="M70 312q26-22 34-2q2 16-14 14" fill="none" class="mark" stroke-width="8" stroke-linecap="round"/>';
const stripes=`<g class="marks"><path d="M200 66q-14 22 0 50q14-28 0-50z"/>${half}<g transform="matrix(-1 0 0 1 400 0)">${half}</g></g>`;
const whiskers='<path d="M84 232Q40 214 2 222M82 250Q38 246 4 262M86 268Q50 276 22 298" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>';
const paw=`<ellipse cx="86" cy="398" rx="47" ry="37" fill="url(#paw)"/><path d="M62 420q-3-14 2-22M85 424v-22M108 419q3-13-2-21" stroke="#4a1f96" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const spots=[[[122,226],[151,238],[181,224]],[[219,236],[246,225],[277,238]],[[124,312],[150,300],[182,313]],[[217,301],[248,314],[276,302]]];
const foam=[[112,232,13],[142,216,10],[165,246,12],[196,221,11],[226,245,13],[252,219,11],[284,236,13],[116,306,12],[150,322,13],[183,302,10],[214,322,13],[246,303,11],[283,312,13]];
const brushAt=[[150,232],[250,232],[150,308],[250,308]];
export function cat(host){
 host.innerHTML=`<svg viewBox="0 -44 400 490" role="img" aria-label="Derpy, a kék tigris">
<defs><clipPath id="mouth"><rect x="97" y="207" width="206" height="128" rx="44"/></clipPath>
<linearGradient id="enamel" x2="0" y2="1"><stop stop-color="#e9ddf5"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fffbe9"/></linearGradient>
<linearGradient id="earpink" x2="0" y2="1"><stop stop-color="#ffc4dd"/><stop offset="1" stop-color="#e0619f"/></linearGradient><linearGradient id="bell" x2=".6" y2="1"><stop stop-color="#fff6c4"/><stop offset=".45" stop-color="#ffc24a"/><stop offset="1" stop-color="#b86a17"/></linearGradient>
<radialGradient id="white" cx=".4" cy=".3"><stop stop-color="#fff"/><stop offset=".7" stop-color="#f1eaff"/><stop offset="1" stop-color="#b9a2ea"/></radialGradient>
<radialGradient id="iris" cx=".5" cy=".75"><stop stop-color="#fff08a"/><stop offset=".5" stop-color="#7fd13b"/><stop offset="1" stop-color="#1f6b3a"/></radialGradient>
<radialGradient id="paw" cx=".4" cy=".2"><stop stop-color="#fffaf0"/><stop offset=".45" class="light"/><stop offset="1" class="dark"/></radialGradient>
<radialGradient id="throat" cx=".5" cy=".35"><stop stop-color="#7d1550"/><stop offset="1" stop-color="#26051f"/></radialGradient>
<radialGradient id="tongue" cx=".5" cy=".2"><stop stop-color="#ffb0c8"/><stop offset="1" stop-color="#ee4c82"/></radialGradient>
<radialGradient id="blush"><stop stop-color="#ff6fb4" stop-opacity=".85"/><stop offset="1" stop-color="#ff6fb4" stop-opacity="0"/></radialGradient>
<radialGradient id="bubble" cx=".33" cy=".28"><stop stop-color="#fff"/><stop offset=".6" stop-color="#e6fbff"/><stop offset="1" stop-color="#9fdcf5"/></radialGradient>
<radialGradient id="shade" cy=".2"><stop offset=".55" stop-color="#16043c" stop-opacity="0"/><stop offset="1" stop-color="#16043c" stop-opacity=".5"/></radialGradient>
<linearGradient id="silk" x2="0" y2="1"><stop stop-color="#ff4f9e"/><stop offset="1" stop-color="#8d1a78"/></linearGradient>
<linearGradient id="handle" x2="0" y2="1"><stop stop-color="#ffc1dd"/><stop offset=".35" stop-color="#ff4f9e"/><stop offset="1" stop-color="#a81a6b"/></linearGradient></defs>
<ellipse cx="200" cy="432" rx="150" ry="13" fill="#0a0320" opacity=".5"/>
${ear}<g transform="matrix(-1 0 0 1 400 0)">${ear}</g>
<ellipse cx="200" cy="212" rx="158" ry="146" class="body"/><g class="fur"></g><ellipse cx="200" cy="216" rx="170" ry="158" fill="url(#shade)"/>
<path d="M66 316q134 86 268 0l9 34q-143 88-286 0z" fill="url(#silk)"/><path d="M62 333q138 82 276 0" fill="none" stroke="#ffd27a" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>
<g class="eyes">${eye(140,146,41,17,-10)}${eye(262,142,36,9,13)}</g>
<path class="closed" d="M113 160q33-36 66 0M221 160q33-36 66 0" fill="none" stroke="#1b0840" stroke-width="10" stroke-linecap="round"/>
<ellipse cx="92" cy="212" rx="31" ry="24" fill="url(#blush)"/><ellipse cx="308" cy="212" rx="31" ry="24" fill="url(#blush)"/>
<rect x="90" y="200" width="220" height="142" rx="51" fill="#5a2a8f" opacity=".8"/><rect x="97" y="207" width="206" height="128" rx="44" fill="url(#throat)"/>
<g clip-path="url(#mouth)"><ellipse cx="200" cy="322" rx="66" ry="48" fill="url(#tongue)"/><path d="M200 288v30" stroke="#c72d66" stroke-width="4" opacity=".5"/>${teeth(203,46)}${teeth(294,46,true)}
${spots.map((zone,z)=>zone.map(([x,y],i)=>`<g class="spot" data-at="${(z+(i+1)/3)/4}"><ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="#b98a1e" opacity=".9"/><circle cx="${x+9}" cy="${y+7}" r="5" fill="#6f7d22"/></g>`).join('')).join('')}</g>
${foam.map(([x,y,r],i)=>`<g class="foam" data-at="${(i+.4)/foam.length}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bubble)"/></g>`).join('')}
<g class="stars" fill="#ffd23f">${[[128,222],[275,226],[205,310]].map(([x,y])=>`<path d="M${x} ${y-20}l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/>`).join('')}</g>
<g class="wear-neck"></g><g class="tongue"><path d="M226 322h56v44q-2 30-28 30t-28-30z" fill="url(#tongue)" stroke="#c72d66" stroke-width="2"/><path d="M254 330v42" stroke="#c72d66" stroke-width="4" stroke-linecap="round" opacity=".5"/></g>
<path d="M181 184q19-9 38 0q2 13-19 24q-21-11-19-24z" fill="#ff7fae" stroke="#a83270" stroke-width="2"/><path d="M188 188q8-4 15-2" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
${whiskers}<g transform="matrix(-1 0 0 1 400 0)">${whiskers}</g>
<g class="bell"><circle cx="200" cy="392" r="24" fill="url(#bell)" stroke="#8f4d12" stroke-width="2"/><path d="M178 390h44" stroke="#8f4d12" stroke-width="3"/><circle cx="200" cy="401" r="5" fill="#4a1f3a"/><path d="M200 393v16" stroke="#4a1f3a" stroke-width="3"/><circle cx="192" cy="380" r="4" fill="#fff" opacity=".9"/></g>
${paw}<g transform="matrix(-1 0 0 1 400 0)">${paw}</g>
<g class="wear"></g>
<g class="brush"><g class="scrub"><rect x="-6" y="-9" width="150" height="17" rx="8" fill="url(#handle)"/><rect x="-36" y="-8" width="46" height="15" rx="7" fill="url(#handle)"/><path d="M-33-8v-19h9v19zM-22-8v-19h9v19zM-11-8v-19h9v19zM0-8v-19h8v19z" fill="#e9fdff" stroke="#38c6d9" stroke-width="2"/></g></g></svg>`;
 const svg=host.firstElementChild,all=q=>[...svg.querySelectorAll(q)];
 const shown=all('.spot'),bubbles=all('.foam'),brush=svg.querySelector('.brush');
 const paint=({share=0,running=false,zone=0,done=false,dirty=true}={})=>{
  shown.forEach(n=>n.classList.toggle('gone',!dirty||done||share>=Number(n.dataset.at)-1e-9));
  bubbles.forEach(n=>n.classList.toggle('on',!done&&share>0&&share>=Number(n.dataset.at)));
  svg.classList.toggle('running',running);svg.classList.toggle('happy',done);
  const [x,y]=brushAt[zone];brush.style.transform=`translate(${x}px,${y}px)`;
 };
 const dress=wear=>{
  const art=slot=>clothes.find(c=>c.id===wear?.[slot]&&c.slot===slot)?.art??'';
  svg.querySelector('.wear-neck').innerHTML=art('neck');svg.querySelector('.bell').style.display=wear?.neck?'none':'';
  svg.querySelector('.wear').innerHTML=slotsOfBody.filter(slot=>slot!=='neck').map(art).join('');
 };
 let now=null;
 const spray=id=>{
  const f=furs.find(x=>x.id===id)??furs[0];if(now===f.id)return;now=f.id;
  svg.querySelector('.fur').innerHTML=fur(f)+(f.tiger?stripes:'');
  const [light,dark]=f.coats.at(f.coats.length>2?-1:0),tone=(t,c=mix(light,dark,t))=>c;
  for(const [name,t] of [['--light',.25],['--mid',.65],['--dark',.95]])svg.style.setProperty(name,tone(t));
  svg.style.setProperty('--mark',f.coats.length>1?mix(...f.coats[1],.6):'#0000');
 };
 let chewing;
 const chew=()=>{svg.classList.remove('chew');void svg.getBoundingClientRect();svg.classList.add('chew');clearTimeout(chewing);chewing=setTimeout(()=>svg.classList.remove('chew'),1300);};
 spray('tiger');paint();return {paint,dress,spray,chew};
}
