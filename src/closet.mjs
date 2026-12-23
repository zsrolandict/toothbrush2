// Derpy holmijai: ruhák, bundaszínező spray-k, hátterek és finomságok. Saját rajzok.
import {p,wire,o,star,spark,gem,heart,box} from './treasures.mjs';
const blossom=([x,y,c])=>[0,72,144,216,288].map(a=>o(Math.round(x+12*Math.cos(a/57.3)),Math.round(y+12*Math.sin(a/57.3)),10,c,1)).join('')+o(x,y,8,'g',1);
const list=[
 ['bow','neck','Szatén masni','130 330 140 110',p('M200 384L146 352V416zM200 384L254 352V416z','p')+wire('M160 370l24 12M160 398l24-12M240 370l-24 12M240 398l-24-12',2,'#ffffff80')+o(200,384,14,'g',2)],
 ['glasses','eyes','Napszemüveg','85 85 230 120',p('M94 128H186V150Q182 190 142 190Q98 190 94 150zM220 126H304V146Q300 182 262 182Q224 182 220 146z','d',5)+wire('M186 136Q203 126 220 134',7)+wire('M108 140l20 0-14 24M234 138l18 0-12 22',4,'#ffffff80')],
 ['hat','head','Partisapka','130 -30 140 130',p('M200-8L250 88Q200 108 150 88z','p')+wire('M180 32L224 46M168 58L238 74',8)+o(200,-8,14,'w')],
 ['medal','neck','Bajnokérem','140 330 120 116',p('M150 344L186 384L198 376L172 338zM250 344L214 384L202 376L228 338z','p')+o(200,402,30,'g',4)+star(200,402,20,'v')],
 ['tophat','head','Cilinder','100 -50 200 150',p('M148 78L140-28Q200-46 260-28L252 78z')+p('M149 48L147 66Q200 86 253 66L251 48Q200 66 149 48z','m')+p('M106 74Q200 118 294 74Q296 96 200 104Q104 96 106 74z')+star(226,60,12)],
 ['stars','eyes','Csillagszemüveg','75 75 250 140',star(140,146,56,'d',5)+star(262,144,52,'d',5)+wire('M178 136Q200 124 224 134',7)+wire('M122 140l14-14M246 138l12-12',5,'#ffffff90')],
 ['phones','head','Neon fejhallgató','25 20 350 230',wire('M58 178C44 14 356 14 342 178',18,'url(#tv)')+wire('M58 178C44 14 356 14 342 178',5)+box(30,144,48,84,20,'c')+box(322,144,48,84,20,'c')+star(54,186,16)+star(346,186,16)],
 ['crown','head','Királyi korona','110 -40 180 145',p('M138 88L122 6L162 42L200-22L238 42L278 6L262 88Q200 108 138 88z','g')+gem(200,56,20)+o(158,66,8,'p',2)+o(242,66,8,'p',2)+o(122,4,8,'c',2)+o(278,4,8,'c',2)+o(200,-24,10,'p',2)],
 ['scarf','neck','Csíkos sál','50 300 300 150',p('M62 312Q200 402 338 312L346 354Q200 448 54 354z','c')+wire('M96 340l-8 32M134 360l-6 34M172 372l-2 34M228 372l2 34M266 360l6 34M304 340l8 32',9,'#fff')+p('M222 388L272 380L280 440L238 444z','c')+wire('M234 408l40-5M238 426l40-5',7,'#fff')],
 ['heartglasses','eyes','Szíves szemüveg','75 75 250 140',p(heart(140,146,46),'p',5)+p(heart(262,144,43),'p',5)+wire('M184 134Q202 124 220 132',7)+wire('M116 130q4-12 14-11M240 128q4-12 13-11',5,'#ffffffb0')],
 ['antenna','head','Csillagantenna','90 -50 220 150',wire('M134 92Q200 46 266 92',9)+wire('M160 72Q150 20 134-4M240 72Q250 20 266-4',5)+star(132,-10,27)+star(268,-10,27)],
 ['pearls','neck','Gyöngysor','50 300 300 130',Array.from({length:13},(_,i)=>{const t=i/12;return o(Math.round(70+260*t),Math.round(326+4*62*t*(1-t)),13,'w',1.5);}).join('')+gem(200,408,24,'p')],
 ['grad','head','Diplomakalap','80 -50 240 160',p('M136 40V88Q200 114 264 88V40z','d')+p('M200-34L312 14L200 62L88 14z','d',4)+wire('M200 14L284 34V72',4)+p('M276 70h16l4 26h-24z','g',1)],
 ['flowers','head','Virágkoszorú','70 20 260 110',[[86,104,'p'],[120,76,'w'],[160,58,'c'],[200,52,'p'],[240,58,'w'],[280,76,'c'],[314,104,'p']].map(blossom).join('')],
 ['goggles','eyes','Búvárszemüveg','75 80 250 130',wire('M96 146L40 160M304 146L360 160',14,'#a81a77')+`<path d="M124 96H276Q312 96 312 146Q312 194 268 194Q224 194 200 172Q176 194 132 194Q88 194 88 146Q88 96 124 96z" fill="#6ff5ff" fill-opacity=".28" stroke="url(#tp)" stroke-width="14"/>`+wire('M112 128l22-18M286 122l12 14',6,'#ffffffc0')],
 ['santa','head','Mikulássapka','90 -50 240 160',p('M126 78Q140-34 216-34Q276-30 306 40Q262 12 246 24Q266 48 270 78Q200 104 126 78z','r')+box(112,68,176,32,16,'w',2)+o(306,44,18,'w',2)],
 ['pendant','neck','Kristálymedál','130 320 140 130',wire('M88 330Q200 392 312 330',5)+gem(200,398,40,'c',4)+spark(222,378,12)],
 ['pirate','head','Kalózkalap','70 -50 260 160',p('M80 84Q92 28 138 30Q152-32 200-32Q248-32 262 30Q308 28 320 84Q200 48 80 84z','d',5)+o(200,20,17,'w',1)+wire('M194 20v1M206 20v1',6,'#25124f')+wire('M178 46l44-14M178 32l44 14',5,'#fff')],
 ['wizard','head','Varázssüveg','90 -60 220 170',p('M208-46L262 82Q200 106 142 82z')+p('M100 80Q200 116 300 80Q306 104 200 110Q94 104 100 80z')+star(200,42,17)+star(228,72,10)+star(172,72,10)+spark(212,2,11)],
 ['unicorn','head','Egyszarvú szarv','120 -60 160 170',p('M200-48L224 84Q200 94 176 84z','h')+wire('M192-2l18-8M187 26l28-11M182 54l38-15M178 78l44-18',4)+[[164,86,'p'],[200,94,'w'],[236,86,'p']].map(blossom).join('')]
];
export const clothes=Object.freeze(list.map(([id,slot,title,view,art])=>Object.freeze({id,slot,title,view,art})));
export const slotsOfBody=Object.freeze(['neck','eyes','head']);

// Bundák: világos–sötét színpárok, és melyik szálra melyik kerül.
const cell=(x,y,size)=>{const row=Math.floor(y/size),u=(x+(row%2)*size/2)%size-size/2;return [u,y-row*size-size/2];};
const tabby=(x,y)=>{const side=Math.abs(x-200);if(y<112&&(side<8||Math.abs(side-34-(112-y)*.12)<7))return 1;return side>98&&Math.abs((y+side*.25)%38-19)<7&&y>150&&y<310?1:0;};
const dots=(size,r)=>(x,y)=>{const [u,v]=cell(x,y,size);return Math.hypot(u,v)<r?1:0;};
const hearts=(x,y)=>{const [u,v]=cell(x,y,62),a=u/15,b=-v/15;return (a*a+b*b-1)**3-a*a*b**3<0?1:0;};
const plain=()=>0;
const cream=[[255,250,240],[208,176,226]];
export const furs=Object.freeze([
 {id:'tiger',title:'Kék tigris',coats:[[[214,240,255],[62,122,214]],[[52,72,168],[12,16,72]]],belly:[[255,255,255],[186,204,240]],pick:()=>0,tiger:true},
 {id:'violet',title:'Lila cirmos',coats:[[[222,196,255],[98,58,186]],[[122,66,190],[44,14,100]]],pick:tabby},
 {id:'pink',title:'Szívecskés',coats:[[[255,196,224],[206,62,138]],[[255,72,146],[140,12,84]]],pick:hearts},
 {id:'white',title:'Hófehér',coats:[[[255,255,255],[182,178,220]]],pick:plain},
 {id:'ginger',title:'Vörös cirmos',coats:[[[255,214,150],[222,104,34]],[[214,92,26],[128,40,14]]],pick:tabby},
 {id:'sea',title:'Tengerpöttyös',coats:[[[176,246,255],[24,128,176]],[[255,255,255],[150,206,230]]],pick:dots(46,12)},
 {id:'mint',title:'Mentacukor',coats:[[[206,255,232],[40,168,130]],[[255,255,255],[176,222,206]]],pick:(x,y)=>Math.abs((x+y)%52-26)<9?1:0},
 {id:'leopard',title:'Leopárd',coats:[[[255,226,150],[206,132,44]],[[130,66,28],[58,24,14]]],pick:(x,y)=>{const [u,v]=cell(x,y,40),r=Math.hypot(u,v);return r>5&&r<14&&Math.abs(Math.atan2(v,u))>.6?1:0;}},
 {id:'berry',title:'Epermancs',coats:[[[255,150,150],[196,24,62]],[[255,244,196],[240,196,110]]],pick:dots(34,5.5)},
 {id:'cocoa',title:'Csokis',coats:[[[222,176,140],[104,56,36]],[[255,240,214],[206,170,130]]],pick:(x,y)=>y<96||x>286?1:0},
 {id:'smoke',title:'Füstcirmos',coats:[[[224,228,240],[104,108,136]],[[92,96,124],[36,36,60]]],pick:tabby},
 {id:'gold',title:'Aranybunda',coats:[[[255,246,184],[214,140,24]],[[255,255,236],[250,204,96]]],pick:hearts},
 {id:'galaxy',title:'Galaxis',coats:[[[112,92,214],[20,10,66]],[[255,255,255],[190,220,255]],[[236,110,214],[96,24,132]]],pick:(x,y)=>dots(38,4)(x,y)?1:Math.sin(x/38+y/55)+Math.cos(y/34)>.75?2:0},
 {id:'rainbow',title:'Szivárvány',coats:[[[255,170,190],[220,48,96]],[[255,214,150],[236,122,36]],[[255,250,170],[222,186,30]],[[186,250,180],[40,164,84]],[[164,234,255],[30,124,206]],[[214,184,255],[118,56,200]]],pick:(x,y)=>Math.max(0,Math.min(5,Math.floor((y-58+Math.abs(x-200)*.22)/46)))}
].map(f=>Object.freeze({belly:cream,...f})));
const rgb=c=>'rgb('+c.join()+')';
export function can(id){
 const f=furs.find(x=>x.id===id),n=f.coats.length;
 const rows=n>2?f.coats.map(([a,b],i)=>`<rect x="26" y="${36+i*56/n}" width="48" height="${56/n+1}" fill="${rgb(a.map((v,k)=>Math.round((v+b[k])/2)))}"/>`).join(''):`<rect x="26" y="36" width="48" height="56" fill="${rgb(f.coats[0][0].map((v,k)=>Math.round((v*1.2+f.coats[0][1][k])/2.2)))}"/>`;
 let mark='';if(n===2)for(let y=36;y<92;y+=4)for(let x=26;x<74;x+=4)if(f.tiger?(x+y*.6+Math.sin(y/7)*5)%17<6:f.pick((x-26)*2.6+130,(y-36)*2.6+(f.pick===tabby?50:120))===1)mark+=`<rect x="${x}" y="${y}" width="4.3" height="4.3" fill="${rgb(f.coats[1][0].map((v,k)=>Math.round((v+f.coats[1][1][k])/2)))}"/>`;
 return `<svg viewBox="8 0 84 100" aria-hidden="true"><g transform="rotate(-10 50 50)">${rows}${mark}<path d="M34 38V90" stroke="#fff" stroke-width="5" opacity=".45"/>${box(26,36,48,56,2,'0')}${p('M28 36Q32 24 42 22H58Q68 24 72 36z','w',2)}${box(43,9,14,13,3,'g',1)}${spark(18,14,9)}${spark(30,6,5)}</g></svg>`;
}
export const wearPicture=id=>{const c=clothes.find(x=>x.id===id);return `<svg viewBox="${c.view}" aria-hidden="true">${c.art}</svg>`;};

export const scenes=Object.freeze([
 ['ej','Derpy városa','assets/ej.svg'],['furdo','Fürdőszoba'],['part','Naplementés part'],['erdo','Varázserdő'],['ur','Világűr'],['cukor','Cukorkaország'],['tenger','Tenger mélye'],['ho','Havas hegyek'],['szinpad','Koncertszínpad']
].map(([id,title,file])=>Object.freeze({id,title,file:file??`assets/hatter/${id}.svg`})));
export const foods=Object.freeze([
 ['apple','🍎','Alma'],['pizza','🍕','Pizza'],['donut','🍩','Fánk'],['icecream','🍦','Fagyi'],['fish','🍣','Szusi'],['cookie','🍪','Süti'],['berry','🍓','Eper'],['melon','🍉','Dinnye'],['burger','🍔','Hamburger'],['cake','🍰','Torta'],['cheese','🧀','Sajt'],['choco','🍫','Csoki']
].map(([id,icon,title])=>Object.freeze({id,icon,title})));
// Derpy városában a játék napszaka szerint kel fel a nap.
export const sceneFile=(id,part)=>id==='ej'&&part==='reggel'?'assets/reggel.svg':scenes.find(s=>s.id===id).file;
// Ami alapból Derpyé, és amit fogmosással lehet megnyerni.
export const starters=Object.freeze(['bow','tiger','violet','ej']);
export const belongings=Object.freeze([...clothes,...furs,...scenes].map(x=>x.id));
