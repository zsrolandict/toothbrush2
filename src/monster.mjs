// Pamacs, a szörny. Eredeti rajz, a játékhoz készült. Négy fognegyed tisztul egymás után.
const teeth=(y,h)=>Array.from({length:6},(_,i)=>`<rect class="tooth" x="${111+i*30}" y="${y}" width="28" height="${h}" rx="8"/>`).join('');
const spots=[[[122,226],[151,238],[181,224]],[[219,236],[246,225],[277,238]],[[124,312],[150,300],[182,313]],[[217,301],[248,314],[276,302]]];
const foam=[[112,232,13],[142,216,10],[165,246,12],[196,221,11],[226,245,13],[252,219,11],[284,236,13],[116,306,12],[150,322,13],[183,302,10],[214,322,13],[246,303,11],[283,312,13]];
const brushAt=[[150,232],[250,232],[150,308],[250,308]];
const wear={
 bow:'<path d="M200 372l-46-24v48zM200 372l46-24v48z" fill="#ff5d8f"/><circle cx="200" cy="372" r="12" fill="#ffd23f"/>',
 hat:'<path d="M200 2l46 82q-46 18-92 0z" fill="#ff5d8f"/><path d="M178 42l50 12M166 64l70 15" stroke="#ffd23f" stroke-width="9"/><circle cx="200" cy="7" r="13" fill="#fff"/>',
 glasses:'<path d="M103 137h82v20q-3 34-40 34t-42-34zM215 137h82v20q-3 34-40 34t-42-34z" fill="#1d1836"/><path d="M180 145h40" stroke="#1d1836" stroke-width="9"/><path d="M118 148l22 0-16 24zM230 148l22 0-16 24z" fill="#ffffff55"/>',
 phones:'<path d="M66 180C60 30 340 30 334 180" fill="none" stroke="#1d1836" stroke-width="15"/><rect x="42" y="152" width="42" height="72" rx="20" fill="#ff5d8f"/><rect x="316" y="152" width="42" height="72" rx="20" fill="#ff5d8f"/>',
 crown:'<path d="M138 86l-8-66 38 32 32-44 32 44 38-32-8 66q-62 18-124 0z" fill="#ffd23f" stroke="#d99a00" stroke-width="4"/><circle cx="200" cy="62" r="9" fill="#ff5d8f"/>'
};
export function monster(host,{dirty=true}={}){
 host.innerHTML=`<svg viewBox="0 0 400 410" role="img" aria-label="Pamacs, a szörny">
<defs><clipPath id="mouth"><rect x="97" y="207" width="206" height="128" rx="44"/></clipPath></defs>
<g class="body"><path d="M104 84Q60 30 88 8q34 22 62 56zM296 84q44-54 16-76-34 22-62 56z" fill="#ffd9a0" stroke="#e8b26a" stroke-width="4"/>
<path d="M200 50q22-20 40 4 28-12 42 14 30 0 34 30 27 12 20 40 22 20 8 44 18 24 0 46 12 28-10 44 4 30-24 40-6 30-36 32-14 24-42 16-16 20-32 4-16 16-32-4-28 8-42-16-30-2-36-32-28-10-24-40-22-16-10-44-18-22 0-46-14-24 8-44-7-28 20-40 4-30 34-30 14-26 42-14 18-24 40-4z" fill="#8257e6"/>
<ellipse cx="200" cy="260" rx="122" ry="98" fill="#a07cf4"/></g>
<g class="eyes"><circle cx="146" cy="152" r="35" fill="#fff"/><circle cx="254" cy="152" r="35" fill="#fff"/><g class="pupils"><circle cx="150" cy="156" r="17" fill="#1d1836"/><circle cx="250" cy="156" r="17" fill="#1d1836"/><circle cx="156" cy="149" r="6" fill="#fff"/><circle cx="256" cy="149" r="6" fill="#fff"/></g></g>
<path class="closed" d="M117 156q29-30 58 0M225 156q29-30 58 0" fill="none" stroke="#1d1836" stroke-width="9" stroke-linecap="round"/>
<circle cx="92" cy="214" r="17" fill="#ff8fb8" opacity=".7"/><circle cx="308" cy="214" r="17" fill="#ff8fb8" opacity=".7"/>
<rect x="97" y="207" width="206" height="128" rx="44" fill="#4a1238"/>
<g clip-path="url(#mouth)"><ellipse cx="200" cy="322" rx="66" ry="46" fill="#ff7a9c"/>${teeth(200,50)}${teeth(292,50)}
${spots.map((zone,z)=>zone.map(([x,y],i)=>`<g class="spot" data-at="${(z+(i+1)/3)/4}"><ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="#c9a227"/><circle cx="${x+9}" cy="${y+7}" r="5" fill="#8f7a1c"/></g>`).join('')).join('')}</g>
${foam.map(([x,y,r],i)=>`<g class="foam" data-at="${(i+.4)/foam.length}"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#bfe9f5" stroke-width="2"/><circle cx="${x-3}" cy="${y-3}" r="${r/4}" fill="#d9f5fc"/></g>`).join('')}
<g class="stars" fill="#ffd23f">${[[128,222],[275,226],[205,310]].map(([x,y])=>`<path d="M${x} ${y-20}l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/>`).join('')}</g>
<g class="wear"></g>
<g class="brush"><g class="scrub"><rect x="-6" y="-9" width="150" height="17" rx="8" fill="#ff5d8f"/><rect x="-36" y="-8" width="46" height="15" rx="7" fill="#ff5d8f"/><path d="M-33-9v-17h40v17z" fill="#fff" stroke="#38c6d9" stroke-width="5"/></g></g></svg>`;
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
