// Saját rajzú kincsek: arany keret, lila, türkiz és rózsaszín drágakövek.
const f=n=>Math.round(n*10)/10;
const poly=(n,x,y,r,k=1,turn=-90)=>Array.from({length:n},(_,i)=>{const a=(turn+i*360/n)*Math.PI/180,q=i%2?r*k:r;return f(x+q*Math.cos(a))+' '+f(y+q*Math.sin(a));}).join('L');
const fill=id=>id==='0'?'fill="none"':`fill="url(#t${id})"`;
export const p=(d,c='v',w=3)=>`<path d="${d}" ${fill(c)} stroke="url(#tg)" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const wire=(d,w=4,c='url(#tg)')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const o=(x,y,r,c='v',w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" ${fill(c)} stroke="url(#tg)" stroke-width="${w}"/>`;
export const box=(x,y,w,h,r,c='v',s=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${fill(c)} stroke="url(#tg)" stroke-width="${s}"/>`;
export const star=(x,y,r,c='g',w=2)=>p(`M${poly(10,x,y,r,.48)}z`,c,w);
export const spark=(x,y,r,c='#fff')=>`<path d="M${poly(8,x,y,r,.25)}z" fill="${c}"/>`;
export const gem=(x,y,r,c='c',w=2)=>`${p(`M${x} ${y-r}L${f(x+r*.7)} ${y}L${x} ${y+r}L${f(x-r*.7)} ${y}z`,c,w)}<path d="M${x} ${y-r}L${f(x+r*.25)} ${y}L${x} ${y+r}L${f(x-r*.25)} ${y}z" fill="#fff" opacity=".4"/>`;
const shine=(d,a=.45)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${a}"/>`;
export const heart=(x,y,s)=>`M${x} ${y+s}C${x-s*1.7} ${y-s*.1} ${x-s*.9} ${y-s*1.3} ${x} ${y-s*.45}C${x+s*.9} ${y-s*1.3} ${x+s*1.7} ${y-s*.1} ${x} ${y+s}z`;
const crystal=(x,y,w,h,c)=>`${p(`M${x} ${y-h}L${x+w} ${y-h*.6}V${y}H${x-w}V${y-h*.6}z`,c)}<path d="M${x} ${y-h}L${x-w*.3} ${y-h*.5}V${y}H${x-w}V${y-h*.6}z" fill="#fff" opacity=".35"/>`;

const groups=[
 ['Ékszerek',[
  ['bracelet','Csillagkarkötő',wire('M12 52C12 26 88 26 88 52',7,'url(#tv)')+p('M10 50Q50 88 90 50V62Q50 100 10 62z')+gem(27,71,8)+gem(73,71,8)+star(50,78,17,'p')],
  ['earring','Holdfülbevaló',wire('M50 8q10 0 8 10t-8 12')+p('M62 30A28 28 0 1 0 76 72A32 32 0 0 1 62 30z','g')+star(62,56,12,'c')+gem(48,92,7,'p')],
  ['clip','Arany csillag hajcsat',wire('M44 58L92 26M48 66L92 38',5)+star(36,58,29)+star(36,58,15,'v')+gem(66,46,7)+gem(82,34,6,'p')],
  ['cuff','Fénykristály mandzsetta',p('M10 30Q50 50 90 30V66Q50 90 10 66z','c')+shine('M18 42Q30 48 38 49')+p('M30 80Q50 58 70 80','c',4)+gem(50,56,24)],
  ['locket','Szívmedál',wire('M14 10Q20 40 50 42Q80 40 86 10',3)+p(heart(50,64,27),'p',4)+shine('M32 54q3-8 9-8')+star(50,64,10)],
  ['ring','Csillaggyűrű',`<circle cx="50" cy="64" r="26" fill="none" stroke="url(#tg)" stroke-width="9"/>`+gem(50,28,24)+spark(74,20,8)],
  ['pearls','Holdgyöngysor',wire('M12 18Q50 118 88 18',2)+[[13,22,6],[18,38,7],[26,53,8],[37,65,9],[63,65,9],[74,53,8],[82,38,7],[87,22,6]].map(a=>o(...a,'w',1.5)).join('')+gem(50,76,19,'v')],
  ['crown','Kristálykorona',p('M14 76L8 32L30 50L50 16L70 50L92 32L86 76z','g',2)+box(13,72,74,14,5,'v')+gem(50,52,15)+o(30,64,5,'p',1)+o(70,64,5,'p',1)+o(8,30,5,'c',2)+o(92,30,5,'c',2)+o(50,13,6,'p',2)]
 ]],
 ['Színpad',[
  ['mic','Csillagmikrofon',`<g transform="rotate(38 50 50)">${p('M41 46H59L55 94H45z')+o(50,28,20,'w')+wire('M33 22H67M31 30H69M42 11V46M50 9V46M58 11V46',1.5)+box(36,42,28,9,4,'g',1)+star(50,64,8,'c',1)}</g>`],
  ['headphones','Neon fejhallgató',wire('M18 58C14 0 86 0 82 58',10,'url(#tv)')+wire('M18 54C14 6 86 6 82 54',3)+box(9,48,22,38,10)+box(69,48,22,38,10)+wire('M29 54v26M71 54v26',4,'#6ff5ff')+spark(20,67,8,'#8ff')+spark(80,67,8,'#8ff')],
  ['lights','Csillagfüzér',wire('M4 24Q50 66 96 24',3)+star(14,42,11,'v')+star(32,55,11,'p')+star(50,60,13)+star(68,55,11,'c')+star(86,42,11,'v')],
  ['spotlight','Reflektor',p('M40 66L36 84H64L60 66z')+box(26,82,48,10,5,'g',1)+`<g transform="rotate(-28 50 46)">${box(18,28,44,38,10)+p('M60 26L82 18V76L60 68z')}<ellipse cx="82" cy="47" rx="9" ry="29" fill="#fff6c2" stroke="url(#tg)" stroke-width="3"/></g>`+star(42,50,9)],
  ['drum','Koncertdob',wire('M14 14L48 40M86 14L52 40',5)+p('M14 40V76Q50 98 86 76V40z','p')+`<ellipse cx="50" cy="40" rx="36" ry="13" fill="#fff3fb" stroke="url(#tg)" stroke-width="4"/>`+wire('M14 46L32 84L50 54L68 84L86 46',2.5)],
  ['amp','Színpadi hangfal',box(20,6,60,88,9)+o(50,28,13,'c')+o(50,28,5,'d',1)+o(50,65,22,'p')+o(50,65,9,'d',2)+wire('M26 14v70M74 14v70',2,'#6ff5ff')],
  ['guitar','Neongitár',`<g transform="rotate(40 50 50)">${box(45,0,10,56,3,'g',1)+box(41,-9,18,14,4)+p('M50 50C24 38 22 62 34 68C16 78 28 100 50 98C72 100 84 78 66 68C78 62 76 38 50 50z','p')+wire('M47 4V84M53 4V84',1,'#fff')+box(40,82,20,5,2,'g',1)+o(50,68,6,'c',2)}</g>`],
  ['piano','Szivárványzongora',box(8,32,84,42,8)+[0,1,2,3,4,5,6].map(i=>`<rect x="${14+i*10.4}" y="46" width="9" height="24" rx="2" fill="${['#ff8fb8','#ffc27a','#fff09a','#9df5b8','#8fe9ff','#a9b4ff','#e2a4ff'][i]}"/>`).join('')+[0,1,3,4,5].map(i=>`<rect x="${20.5+i*10.4}" y="46" width="6" height="14" rx="1" fill="#1b0b45"/>`).join('')+wire('M20 76L14 92M80 76L86 92',5)+spark(22,20,10,'#ffe79e')+spark(50,14,8,'#8ff')+spark(76,20,11,'#ff9bd6')]
 ]],
 ['Kabalák',[
  ['moonbell','Holdcsengő',wire('M50 6v12',4)+p('M50 16C24 18 32 56 16 70H84C68 56 76 18 50 16z','g',2)+o(50,78,9,'v')+p('M57 34A14 14 0 1 0 62 56A16 16 0 0 1 57 34z','v',1)],
  ['paw','Ritmusmancs',`<ellipse cx="50" cy="66" rx="27" ry="22" ${fill('p')} stroke="url(#tg)" stroke-width="3"/>`+o(18,46,10,'p')+o(38,26,11,'p')+o(62,26,11,'p')+o(82,46,10,'p')+wire('M45 74V56L58 53V70',3)+o(42,75,4,'g',1)+o(55,71,4,'g',1)],
  ['pinwheel','Szélforgó',wire('M50 42V96',5)+[0,90,180,270].map((a,i)=>`<g transform="rotate(${a} 50 40)">${p('M50 40V6Q76 10 68 34z','pcvm'[i])}</g>`).join('')+o(50,40,6,'g',1)],
  ['comet','Üstökös',p('M94 8Q66 14 46 38L62 54Q84 34 94 8z','c',1)+p('M70 8Q46 16 36 38L48 44z','v',1)+p('M94 32Q86 54 64 64L58 52z','p',1)+star(38,62,29)+spark(32,54,8)],
  ['lotus','Neonvirág',[-64,64,-34,34,0].map((a,i)=>`<g transform="rotate(${a} 50 78)">${p('M50 78Q28 46 50 18Q72 46 50 78z',i===4?'p':i>1?'v':'c')}</g>`).join('')+o(50,76,8,'g',1)],
  ['key','Bűvös kulcs',o(50,26,20,'v',6)+gem(50,26,12)+wire('M50 48V90M50 78H66M50 90H70',7)],
  ['fish','Szerencsehal',p('M70 50L94 28Q88 50 94 72z','p')+p('M8 52Q36 14 74 50Q36 88 8 52z','c')+wire('M36 34q12 17 0 34M50 37q9 14 0 28',2.5)+o(22,48,5,'d',2)+p('M36 32Q48 10 60 38','p')],
  ['owl','Csillagbagoly',p('M20 18L36 26Q50 20 64 26L80 18Q88 52 80 74Q68 94 50 94Q32 94 20 74Q12 52 20 18z')+o(36,44,14,'w')+o(64,44,14,'w')+o(38,45,6,'d',0)+o(62,45,6,'d',0)+p('M50 50L56 60L50 68L44 60z','g',1)+wire('M36 74q7 7 14 0q7 7 14 0',3)+star(50,18,9,'c',1)]
 ]],
 ['Kristályok',[
  ['sea','Tengerkristály',crystal(50,90,22,78,'c')],
  ['fire','Tűzkristály',p('M50 6C58 30 84 40 78 68Q72 94 50 94Q28 94 22 68C20 50 36 48 38 30Q46 24 50 6z','o')+gem(50,68,20,'g')],
  ['forest','Erdőkristály',p('M50 8Q90 28 78 66Q68 90 50 94Q32 90 22 66Q10 28 50 8z','m')+wire('M50 22V88M50 50L68 36M50 50L32 36M50 70L66 56M50 70L34 56',2.5)],
  ['heartgem','Szívkristály',p(heart(50,54,38),'p')+`<path d="M50 92L30 48L50 38L70 48z" fill="#fff" opacity=".35"/>`+shine('M24 40q4-12 14-11')],
  ['moongem','Holdkristály',p('M66 8A44 44 0 1 0 92 68A48 48 0 0 1 66 8z','w')+`<path d="M66 8L40 34L34 64L92 68Q50 100 24 74Q2 30 66 8z" fill="#b69cff" opacity=".35"/>`+gem(72,38,14)],
  ['cluster','Kristályliget',crystal(26,88,12,44,'p')+crystal(76,88,11,38,'m')+crystal(50,92,17,80,'v')+spark(80,28,9)],
  ['snow','Csillagkristály',[0,60,120,180,240,300].map(a=>`<g transform="rotate(${a} 50 50)">${gem(50,23,19)}</g>`).join('')+star(50,50,15)],
  ['portal','Portálfény',p(`M${poly(6,50,50,42)}z`,'c',6)+`<path d="M${poly(6,50,50,28)}z" fill="#fff" opacity=".25"/><path d="M50 12V88M17 31L83 69M83 31L17 69" stroke="#fff" stroke-width="2" opacity=".6"/>`+spark(50,50,24)+[0,1,2,3,4,5].map(i=>gem(f(50+42*Math.cos((i*60-90)*Math.PI/180)),f(50+42*Math.sin((i*60-90)*Math.PI/180)),8,'v',1.5)).join('')]
 ]],
 ['Klubszoba',[
  ['cushion','Puha párna',p('M16 20Q50 28 84 20Q76 50 84 80Q50 72 16 80Q24 50 16 20z','p')+wire(heart(50,50,16),3)+o(15,20,6,'g',1)+o(85,20,6,'g',1)+o(15,80,6,'g',1)+o(85,80,6,'g',1)],
  ['poster','Koncertplakát',box(18,8,64,84,4)+star(50,38,20,'p')+wire('M28 68H72M34 78H66',4)+spark(28,20,6)+spark(72,20,6)],
  ['neon','Neonlámpa',wire('M50 60V84',6)+box(28,82,44,9,4,'g',1)+`<path d="M${poly(10,50,36,30,.48)}z" fill="none" stroke="#ff5fc0" stroke-width="9" stroke-linejoin="round" opacity=".5"/><path d="M${poly(10,50,36,30,.48)}z" fill="none" stroke="#ffe6fa" stroke-width="4" stroke-linejoin="round"/>`],
  ['disco','Diszkógömb',wire('M50 2v14',4)+o(50,54,37,'c')+`<path d="M13 54H87M18 36H82M18 72H82M50 17V91M50 17Q20 54 50 91M50 17Q80 54 50 91" stroke="#fff" stroke-width="2" fill="none" opacity=".65"/>`+spark(34,38,13)+spark(70,68,9,'#ffb8f0')],
  ['lantern','Ünnepi lampion',wire('M50 2v12',4)+p('M34 18H66Q92 46 66 76H34Q8 46 34 18z','o')+wire('M50 18V76M42 18Q24 46 42 76M58 18Q76 46 58 76',2)+box(30,12,40,8,3,'g',1)+box(30,74,40,8,3,'g',1)+wire('M50 82v14M42 82v9M58 82v9',3,'#ff6bb5')],
  ['blossom','Virágzó cseresznyefa',wire('M50 94Q46 70 52 54M52 66L72 46M50 72L28 50',7,'#9b5a4a')+[[28,40,17],[72,38,17],[50,26,20],[40,50,12],[62,52,12]].map(a=>o(...a,'p',1.5)).join('')+[[24,38],[46,22],[58,32],[74,36],[40,50],[64,52]].map(([x,y])=>spark(x,y,7)).join('')+box(34,90,32,6,3,'g',1)],
  ['aquarium','Holdhalas akvárium',o(50,48,40,'c')+`<ellipse cx="50" cy="20" rx="24" ry="6" fill="#dffcff" opacity=".8"/>`+p('M26 52Q42 32 62 50Q42 70 26 52zM60 50L74 40V62z','o',2)+o(35,49,2,'d',0)+wire('M66 80q-6-10 0-18M74 74q-5-7 1-13',3,'#5df0a8')+box(26,84,48,10,5,'g',1)],
  ['planet','Bolygóvetítő',o(50,48,27,'v')+shine('M34 40q6-10 14-10')+`<ellipse cx="50" cy="48" rx="46" ry="13" fill="none" stroke="url(#tg)" stroke-width="6" transform="rotate(-18 50 48)"/><path d="M24 44A27 27 0 0 1 76 44" ${fill('v')}/>`+spark(16,18,9)+spark(84,80,9,'#8ff')+gem(84,16,8,'p')]
 ]],
 ['Fellépőruhák',[
  ['bow','Szatén masni',p('M50 46L12 22V74zM50 46L88 22V74z','p')+p('M46 52L32 90L48 82L52 82L68 90L54 52z','p')+o(50,47,10,'g',2)],
  ['shades','Csillagszemüveg',star(27,52,25,'d',3)+star(73,52,25,'d',3)+wire('M44 46Q50 40 56 46',5)+shine('M20 48l8-8',.7)+shine('M66 48l8-8',.7)],
  ['fan','Koncertlegyező',p('M50 88L6 42Q50-8 94 42z')+wire('M50 88L22 28M50 88L40 19M50 88L60 19M50 88L78 28',2)+wire('M20 54Q50 18 80 54',3,'#ff8fcb')+o(50,87,6,'p',2)],
  ['boots','Csillagcsizma',p('M34 8H64V58Q90 62 90 82V88H34z')+box(32,84,60,9,4,'g',1)+box(31,8,36,10,4,'c',2)+star(50,44,11,'p',1)],
  ['cap','Pompomos sapka',p('M16 66Q16 22 50 22Q84 22 84 66z','c')+wire('M36 62Q36 32 46 24M64 62Q64 32 54 24',3,'#ffffff99')+box(10,62,80,20,9,'p')+o(50,18,13,'w',2)],
  ['pack','Szárnyas hátizsák',p('M24 40L2 26Q4 62 24 70zM76 40L98 26Q96 62 76 70z','w')+wire('M38 20Q50 2 62 20',5)+box(22,18,56,74,18)+box(30,54,40,28,8,'p')+star(50,38,10)],
  ['jacket','Vadászdzseki',p('M34 10L6 30L16 60L26 52V92H74V52L84 60L94 30L66 10L50 26z')+p('M34 10L50 26L38 50zM66 10L50 26L62 50z','p',2)+wire('M50 28V90',3)+gem(36,70,7)+gem(64,70,7)+star(22,34,7,'g',1)+star(78,34,7,'g',1)],
  ['gown','Holografikus koncertruha',p('M36 8L42 24Q50 30 58 24L64 8L70 12L64 44Q92 68 92 90Q50 102 8 90Q8 68 36 44L30 12z','h')+wire('M37 44Q50 50 63 44',5)+wire('M44 52Q30 72 28 90M56 52Q70 72 72 90',2,'#ffffffaa')+star(50,68,11)+spark(22,82,7)+spark(80,80,7)]
 ]]
];
export const tiers=Object.freeze({basic:'Gyakori',rare:'Ritka',epic:'Epikus',legendary:'Legendás'});
const tierOf=i=>i<3?'basic':i<6?'rare':i===6?'epic':'legendary';
export const treasureSets=Object.freeze(groups.map(([title,items])=>Object.freeze({title,items:Object.freeze(items.map(([id])=>id))})));
const all=new Map(groups.flatMap(([,items])=>items.map(([id,title,art],i)=>[id,{id,title,art,tier:tierOf(i)}])));
export const treasure=id=>all.get(id);
// Elválasztási hely a hosszú, összetett neveknek.
export const hyphenate=text=>text.replace(/(Csillag|Holdfül|Hold|Kristály|Tenger|Szivárvány|Koncert|Szerencse|Ritmus|Vadász|Szél|Erdő|Bolygó|cseresznye|Diszkó|Neon|Fény|Diploma|Mikulás|Búvár|Varázs|Virág|Fej|fej|Kalóz|Bajnok)(?=\p{Ll}{3})/gu,'$1\u00ad');
export const picture=id=>`<svg viewBox="-2 -2 104 104" aria-hidden="true">${all.get(id).art}</svg>`;
// A közös színátmenetek egyszer kerülnek az oldalra.
export const paints='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+Object.entries({
 g:['#fff6c4','#ffc24a','#b86a17'],v:['#c99bff','#7a35d8','#35107d'],c:['#d5ffff','#35cfe8','#12659f'],p:['#ffd0ea','#ff5fae','#a81a77'],m:['#dcffd9','#3fdca0','#0f6d6a'],
 o:['#fff0a0','#ff8f3d','#d32f63'],w:['#ffffff','#efe6ff','#a996dd'],d:['#5a4596','#25124f','#0d0524'],r:['#ff9a9a','#e8264f','#8a0f3c'],h:['#c8fff5','#f3b6ff','#8f9dff']
}).map(([id,[a,b,c]])=>`<linearGradient id="t${id}" x1=".2" x2=".75" y2="1"><stop stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')+'</defs></svg>';
