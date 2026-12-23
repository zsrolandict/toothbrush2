// Pamacs, a szörny. Eredeti rajz, a játékhoz készült: a szőrt a program rajzolja szálanként.
let seed=7;
const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join()+')';
function fur(){
 seed=7;const tones=Array.from({length:9},(_,i)=>mix([196,160,255],[70,28,150],i/8)),rows=tones.map(()=>'');
 const strand=(x,y,angle,length,width,tone)=>{
  const c=Math.cos(angle),n=Math.sin(angle),bend=(rnd()-.5)*length*.5,f=v=>v.toFixed(1);
  rows[Math.max(0,Math.min(8,tone))]+=`M${f(x-n*width)} ${f(y+c*width)}Q${f(x+c*length*.6-n*bend)} ${f(y+n*length*.6+c*bend)} ${f(x+c*length)} ${f(y+n*length)}Q${f(x+c*length*.5-n*bend)} ${f(y+n*length*.5+c*bend)} ${f(x+n*width)} ${f(y-c*width)}z`;
 };
 for(let ring=30;ring>=0;ring--){
  const r=ring/30;
  for(let k=0,count=16+ring*4;k<count;k++){
   const t=k/count*2*Math.PI+rnd()*.12,x=200+146*r*Math.cos(t),y=212+152*r*Math.sin(t),light=(x-130)*.0024+(y-90)*.0036;
   strand(x,y,t+(rnd()-.5)*.8+(Math.cos(t)>0?.3:-.3),16+rnd()*15,2.1+rnd()*1.6,Math.round(light*8.4+rnd()*2.4-.9));
  }
 }
 return rows.map((d,i)=>`<path d="${d}" fill="${tones[i]}"/>`).join('');
}
const teeth=(y,h,low)=>Array.from({length:6},(_,i)=>`<path d="M${112+i*30} ${y}h26v${h-9}q0 9-9 9h-8q-9 0-9-9z" ${low?`transform="rotate(180 ${125+i*30} ${y+h/2})"`:''} fill="url(#enamel)" stroke="#d8cbe8" stroke-width="1.5"/>`).join('');
const eye=x=>`<g><circle cx="${x}" cy="152" r="39" fill="#2d0f63" opacity=".45"/><circle cx="${x}" cy="150" r="36" fill="url(#white)"/><g class="pupils"><circle cx="${x}" cy="153" r="23" fill="url(#iris)"/><circle cx="${x}" cy="153" r="12" fill="#0d0524"/><circle cx="${x-8}" cy="143" r="7.5" fill="#fff"/><circle cx="${x+9}" cy="163" r="3.5" fill="#fff" opacity=".85"/></g></g>`;
const horn=`<path d="M112 92Q58 58 78 4q30 28 74 58z" fill="url(#horn)"/><path d="M80 30q12 2 22-5M86 50q18 0 32-11M98 70q20-2 34-17" fill="none" stroke="#b5622a" stroke-width="4" opacity=".6"/>`;
const paw=`<ellipse cx="86" cy="398" rx="47" ry="37" fill="url(#paw)"/><path d="M62 420q-3-14 2-22M85 424v-22M108 419q3-13-2-21" stroke="#4a1f96" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const spots=[[[122,226],[151,238],[181,224]],[[219,236],[246,225],[277,238]],[[124,312],[150,300],[182,313]],[[217,301],[248,314],[276,302]]];
const foam=[[112,232,13],[142,216,10],[165,246,12],[196,221,11],[226,245,13],[252,219,11],[284,236,13],[116,306,12],[150,322,13],[183,302,10],[214,322,13],[246,303,11],[283,312,13]];
const brushAt=[[150,232],[250,232],[150,308],[250,308]];
const wear={
 bow:'<path d="M200 384l-50-26v52zM200 384l50-26v52z" fill="#ff5d8f"/><circle cx="200" cy="384" r="13" fill="#ffd23f"/>',
 hat:'<path d="M200 2l46 82q-46 18-92 0z" fill="#ff5d8f"/><path d="M178 42l50 12M166 64l70 15" stroke="#ffd23f" stroke-width="9"/><circle cx="200" cy="7" r="13" fill="#fff"/>',
 glasses:'<path d="M103 137h82v20q-3 34-40 34t-42-34zM215 137h82v20q-3 34-40 34t-42-34z" fill="#1d1836"/><path d="M180 145h40" stroke="#1d1836" stroke-width="9"/><path d="M118 148l22 0-16 24zM230 148l22 0-16 24z" fill="#ffffff55"/>',
 phones:'<path d="M66 180C60 30 340 30 334 180" fill="none" stroke="#1d1836" stroke-width="15"/><rect x="42" y="152" width="42" height="72" rx="20" fill="#ff5d8f"/><rect x="316" y="152" width="42" height="72" rx="20" fill="#ff5d8f"/>',
 crown:'<path d="M138 86l-8-66 38 32 32-44 32 44 38-32-8 66q-62 18-124 0z" fill="#ffd23f" stroke="#d99a00" stroke-width="4"/><circle cx="200" cy="62" r="9" fill="#ff5d8f"/>',
 flowers:[[92,96,'#ff5d8f'],[124,68,'#fff'],[162,52,'#ffd23f'],[200,47,'#ff5d8f'],[238,52,'#fff'],[276,68,'#ffd23f'],[308,96,'#ff5d8f']].map(([x,y,c])=>[0,72,144,216,288].map(a=>`<circle cx="${x+12*Math.cos(a/57.3)}" cy="${y+12*Math.sin(a/57.3)}" r="10" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="8" fill="#ff9f1c"/>`).join(''),
 wizard:'<path d="M206-34l52 118q-58 22-116 0z" fill="#2b2f8f"/><ellipse cx="200" cy="86" rx="92" ry="15" fill="#1f2270"/><path d="M196 30l4 11 11 4-11 4-4 11-4-11-11-4 11-4zM226 56l3 8 8 3-8 3-3 8-3-8-8-3 8-3zM170 58l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#ffd23f"/>'
};
export function monster(host,{dirty=true}={}){
 host.innerHTML=`<svg viewBox="0 -44 400 490" role="img" aria-label="Pamacs, a szörny">
<defs><clipPath id="mouth"><rect x="97" y="207" width="206" height="128" rx="44"/></clipPath>
<linearGradient id="enamel" x2="0" y2="1"><stop stop-color="#e9ddf5"/><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#fffbe9"/></linearGradient>
<linearGradient id="horn" x2="1" y2="1"><stop stop-color="#fff1c4"/><stop offset=".5" stop-color="#ffc265"/><stop offset="1" stop-color="#c8652f"/></linearGradient>
<radialGradient id="white" cx=".4" cy=".3"><stop stop-color="#fff"/><stop offset=".7" stop-color="#f1eaff"/><stop offset="1" stop-color="#b9a2ea"/></radialGradient>
<radialGradient id="iris" cx=".5" cy=".75"><stop stop-color="#7dffe0"/><stop offset=".55" stop-color="#12b5a5"/><stop offset="1" stop-color="#054a63"/></radialGradient>
<radialGradient id="paw" cx=".4" cy=".2"><stop stop-color="#c6a4ff"/><stop offset="1" stop-color="#6430c8"/></radialGradient>
<radialGradient id="throat" cx=".5" cy=".35"><stop stop-color="#7d1550"/><stop offset="1" stop-color="#26051f"/></radialGradient>
<radialGradient id="tongue" cx=".5" cy=".2"><stop stop-color="#ffb0c8"/><stop offset="1" stop-color="#ee4c82"/></radialGradient>
<radialGradient id="blush"><stop stop-color="#ff6fb4" stop-opacity=".85"/><stop offset="1" stop-color="#ff6fb4" stop-opacity="0"/></radialGradient>
<radialGradient id="bubble" cx=".33" cy=".28"><stop stop-color="#fff"/><stop offset=".6" stop-color="#e6fbff"/><stop offset="1" stop-color="#9fdcf5"/></radialGradient>
<radialGradient id="shade" cy=".2"><stop offset=".55" stop-color="#16043c" stop-opacity="0"/><stop offset="1" stop-color="#16043c" stop-opacity=".55"/></radialGradient>
<linearGradient id="silk" x2="0" y2="1"><stop stop-color="#ff4f9e"/><stop offset="1" stop-color="#8d1a78"/></linearGradient>
<linearGradient id="handle" x2="0" y2="1"><stop stop-color="#ffc1dd"/><stop offset=".35" stop-color="#ff4f9e"/><stop offset="1" stop-color="#a81a6b"/></linearGradient></defs>
<ellipse cx="200" cy="432" rx="150" ry="13" fill="#0a0320" opacity=".5"/>
${horn}<g transform="matrix(-1 0 0 1 400 0)">${horn}</g>
<ellipse cx="200" cy="212" rx="146" ry="152" fill="#6c3bd0"/>${fur()}<ellipse cx="200" cy="216" rx="158" ry="162" fill="url(#shade)"/>
<path d="M66 316q134 86 268 0l9 34q-143 88-286 0z" fill="url(#silk)"/><path d="M62 333q138 82 276 0" fill="none" stroke="#ffd27a" stroke-width="4" stroke-dasharray="2 11" stroke-linecap="round"/>
<g class="eyes">${eye(146)}${eye(254)}</g>
<path class="closed" d="M113 160q33-36 66 0M221 160q33-36 66 0" fill="none" stroke="#1b0840" stroke-width="10" stroke-linecap="round"/>
<ellipse cx="92" cy="212" rx="31" ry="24" fill="url(#blush)"/><ellipse cx="308" cy="212" rx="31" ry="24" fill="url(#blush)"/>
<rect x="90" y="200" width="220" height="142" rx="51" fill="#3b1580" opacity=".75"/><rect x="97" y="207" width="206" height="128" rx="44" fill="url(#throat)"/>
<g clip-path="url(#mouth)"><ellipse cx="200" cy="322" rx="66" ry="48" fill="url(#tongue)"/><path d="M200 288v30" stroke="#c72d66" stroke-width="4" opacity=".5"/>${teeth(203,46)}${teeth(294,46,true)}
${spots.map((zone,z)=>zone.map(([x,y],i)=>`<g class="spot" data-at="${(z+(i+1)/3)/4}"><ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="#b98a1e" opacity=".9"/><circle cx="${x+9}" cy="${y+7}" r="5" fill="#6f7d22"/></g>`).join('')).join('')}</g>
${foam.map(([x,y,r],i)=>`<g class="foam" data-at="${(i+.4)/foam.length}"><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bubble)"/></g>`).join('')}
<g class="stars" fill="#ffd23f">${[[128,222],[275,226],[205,310]].map(([x,y])=>`<path d="M${x} ${y-20}l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/>`).join('')}</g>
${paw}<g transform="matrix(-1 0 0 1 400 0)">${paw}</g>
<g class="wear"></g>
<g class="brush"><g class="scrub"><rect x="-6" y="-9" width="150" height="17" rx="8" fill="url(#handle)"/><rect x="-36" y="-8" width="46" height="15" rx="7" fill="url(#handle)"/><path d="M-33-8v-19h9v19zM-22-8v-19h9v19zM-11-8v-19h9v19zM0-8v-19h8v19z" fill="#e9fdff" stroke="#38c6d9" stroke-width="2"/></g></g></svg>`;
 const svg=host.firstElementChild,all=q=>[...svg.querySelectorAll(q)];
 const shown=all('.spot'),bubbles=all('.foam'),brush=svg.querySelector('.brush');
 const paint=({share=0,running=false,zone=0,done=false}={})=>{
  shown.forEach(n=>n.classList.toggle('gone',!dirty||done||share>=Number(n.dataset.at)-1e-9));
  bubbles.forEach(n=>n.classList.toggle('on',!done&&share>0&&share>=Number(n.dataset.at)));
  svg.classList.toggle('running',running);svg.classList.toggle('happy',done);
  const [x,y]=brushAt[zone];brush.style.transform=`translate(${x}px,${y}px)`;
 };
 const dress=id=>{svg.querySelector('.wear').innerHTML=wear[id]??'';};
 paint();return {paint,dress};
}
