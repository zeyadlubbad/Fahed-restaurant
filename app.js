/* الاسم والدفع والتوصيل بملف config.js، والمنيو والأسعار هون */
const SIZES=[['صغير',.86],['وسط',1],['كبير',1.13]];
const MENU=[
 {id:'pizza',name:'بيتزا',bg:'#e8401f',on:'#ffffff',step:8,kinds:[
   {id:'margherita',name:'مارغريتا',desc:'صلصة بندورة، موزاريلا طازة، ريحان',price:28},
   {id:'pepperoni',name:'ببروني',desc:'ببروني بقري مقرمش وجبنة سايحة',price:34},
   {id:'veggie',name:'خضار الفرن',desc:'فطر، فلفل، زيتون، بندورة',price:30}],
  extras:[{id:'tomato',name:'بندورة',ing:'tomato',n:9,s:.85,price:3},{id:'olive',name:'زيتون',ing:'olive',n:18,price:3},{id:'chili',name:'فلفل حار',ing:'chili',n:15,price:2},{id:'corn',name:'ذرة',ing:'corn',n:46,price:3}]},
 {id:'burger',name:'برجر',bg:'#ffb400',on:'#24100a',step:0,nosize:1,kinds:[
   {id:'classic',name:'كلاسيك',desc:'لحمة مشوية، شيدر، خس، بندورة',price:25},
   {id:'double',name:'دبل سماش',desc:'قطعتين سماش، دبل جبنة، بصل',price:36},
   {id:'crispy',name:'كرسبي دجاج',desc:'صدر دجاج مقرمش، مخلل، شيدر',price:27},
   {id:'build',name:'ابني برجرك',desc:'ابدأ من الخبزة وركّب طبقة فوق طبقة',price:6}],
  max:4,limit:9,groups:['لحمة','جبنة','إضافات'],extras:[
   {g:0,id:'patty',name:'لحمة',ing:'patty',price:10},{g:0,id:'crispy',name:'كرسبي',ing:'crispy',price:9},{g:0,id:'falafel',name:'فلافل',ing:'falafel',price:5},
   {g:1,id:'cheese',name:'شيدر',ing:'cheese',price:3},{g:1,id:'mozza',name:'موزاريلا',ing:'mozza',price:3},{g:1,id:'halloumi',name:'حلوم',ing:'halloumi',price:5},
   {g:2,id:'lettuce',name:'خس',ing:'lettuce',price:1},{g:2,id:'tomato',name:'بندورة',ing:'tomato',price:1},{g:2,id:'onion',name:'بصل',ing:'onion',price:1},{g:2,id:'pickle',name:'مخلل',ing:'pickle',price:1},{g:2,id:'egg',name:'بيض',ing:'egg',price:3},{g:2,id:'rings',name:'حلقات بصل',ing:'rings',price:4},{g:2,id:'jalapeno',name:'هالبينو',ing:'jalapeno',price:2},{g:2,id:'mushroom',name:'فطر',ing:'mushroom',price:3}]},
 {id:'grill',name:'ع الفحم',bg:'#63bdf2',on:'#24100a',step:0,nosize:1,kinds:[
   {id:'quarter',name:'ربع دجاجة',desc:'فخذ ودبوس ع الفحم، لشخص',price:16},
   {id:'half',name:'نص دجاجة',desc:'صدر وجناح وفخذ، لشخصين',price:30},
   {id:'whole',name:'دجاجة كاملة',desc:'الدجاجة كلها، لأربع أشخاص',price:56}],
  groups:['جوانب','صوصات','مشروبات'],extras:[
   {g:0,id:'bread',name:'خبز صاج',price:2},{g:0,id:'fries',name:'بطاطا',price:6},{g:0,id:'salad',name:'سلطة',price:6},{g:0,id:'rice',name:'رز',price:7},
   {g:1,id:'garlic',name:'ثومية',price:2},{g:1,id:'hot',name:'شطة',price:1},{g:1,id:'bbq',name:'باربكيو',price:2},{g:1,id:'tahini',name:'طحينة',price:2},
   {g:2,id:'cola',name:'كولا',price:4},{g:2,id:'orange',name:'برتقال',price:4},{g:2,id:'lemon',name:'ليمون',price:4}]},
 {id:'wrap',name:'شاورما',solo:1,bg:'#f56b9c',on:'#24100a',step:5,kinds:[
   {id:'chicken',name:'شاورما دجاج',desc:'دجاج متبّل، ثومية، مخلل لفت',price:18},
   {id:'meat',name:'شاورما لحمة',desc:'لحمة ع السيخ، خس، ثومية',price:24},
   {id:'falafel',name:'صاج فلافل',desc:'فلافل سخنة، بندورة، مخلل لفت',price:12}],
  extras:[{id:'turnip',name:'لفت',ing:'turnip',n:12,price:1},{id:'fries',name:'بطاطا',ing:'fries',n:12,price:3},{id:'garlic',name:'ثومية',ing:'garlic',n:9,price:2},{id:'chili',name:'شطة',ing:'chili',n:14,price:1}]},
 {id:'drink',name:'عصير',bg:'#3cc08a',on:'#24100a',step:3,kinds:[
   {id:'lemonmint',name:'ليمون ونعنع',desc:'ليمون معصور، نعنع، ثلج',price:10},
   {id:'orange',name:'برتقال',desc:'برتقال طازة بدون سكر',price:12},
   {id:'berry',name:'فراولة',desc:'فراولة مخفوقة مع ثلج',price:14}],
  extras:[{id:'mint',name:'نعنع',ing:'mint',n:7,price:1,tint:'#7fc23c'},{id:'strawberry',name:'فراولة',ing:'strawberry',n:5,price:3,wall:1,tint:'#ee2545'},{id:'orange',name:'برتقال',ing:'orange',n:5,s:.85,price:2,wall:1,tint:'#ff9010'},{id:'ice',name:'ثلج',ing:'ice',n:5,price:0}]},
];
document.title='مطعم '+SHOP.name;document.querySelectorAll('[data-name]').forEach(e=>e.textContent=SHOP.name);
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cur=n=>n+' '+SHOP.currency;
let ci=0,ki=0,size=1,ex=[],grp=0,busy=false,making=false,pics={},bag=[];
try{const s=JSON.parse(localStorage.getItem('luqma')||'{}');bag=(s.bag||[]).filter(b=>MENU[b.c]?.kinds[b.k]&&SIZES[b.s]&&b.q>0&&b.x.every(x=>MENU[b.c].extras.some(e=>e.id===x)));$('#note').value=s.note||''}catch{}
const save=()=>{try{localStorage.setItem('luqma',JSON.stringify({bag,note:$('#note').value}))}catch{}};
let G=null;
const cat=()=>MENU[ci],kind=()=>cat().kinds[ki];
const cost=(c,k,s,x)=>MENU[c].kinds[k].price+(s-1)*MENU[c].step+x.reduce((a,id)=>a+MENU[c].extras.find(e=>e.id===id).price,0);

$('.tabs').innerHTML=MENU.map((c,i)=>`<button role="tab" data-i="${i}" ${c.on==='#ffffff'?'':'data-dark'}>${c.name}</button>`).join('');
$('.sizes').innerHTML=SIZES.map((s,i)=>`<button data-i="${i}">${s[0]}</button>`).join('');
$('#bands').innerHTML=MENU.map((c,i)=>`<div class="band" style="background:${c.bg};color:${c.on}"><div class="in"><h3>${c.name}</h3><ul>${c.kinds.map((k,j)=>`<li><button data-c="${i}" data-k="${j}"><span class="ph" data-pic="${c.id+k.id}"></span><span><strong>${k.name}</strong><p>${k.desc}</p></span><em>${cur(k.price)}</em></button></li>`).join('')}</ul></div></div>`).join('');

function paint(){
  const c=cat(),k=kind(),st=$('#stage').style;st.setProperty('--bg',c.bg);st.setProperty('--on',c.on);
  $$('.tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===ci));
  $('#nm').textContent=$('#mkname').textContent=k.name;$('#ds').textContent=k.desc;$('#pr').textContent=cur(k.price);
  $('.dots').innerHTML=c.kinds.map((x,i)=>`<button data-i="${i}" aria-label="${x.name}" aria-current="${i===ki}"><i></i></button>`).join('');
  $$('.sizes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===size));
  $$('.chips>div').forEach(b=>{const n=ex.filter(x=>x===b.dataset.id).length;b.classList.toggle('on',n>0);b.querySelector('i').textContent=n>1?' ×'+n:''});
  $$('.grp button').forEach((b,i)=>{const n=ex.filter(x=>c.extras.find(e=>e.id===x).g===i).length;b.setAttribute('aria-pressed',i===grp);b.querySelector('b').textContent=n||''});
  $('#mp').innerHTML=cost(ci,ki,size,[...ex])+`<small>${SHOP.currency}</small>`;
}
function chips(){const c=cat(),L=c.extras.filter(e=>!c.groups||e.g===grp);
  if(G)L.forEach(e=>{const n='x'+c.id+e.id;pics[n]=pics[n]||G.chip(e,c.id)});
  $('.sizes').hidden=!!c.nosize;$('.grp').hidden=!c.groups;$('.grp').innerHTML=(c.groups||[]).map((g,i)=>`<button data-i="${i}">${g}<b></b></button>`).join('');
  $('.chips').innerHTML=L.map(e=>{const p=pics['x'+c.id+e.id];return`<div data-id="${e.id}"><button class="add"><span>${p?`<img src="${p}" alt="">`:''}</span>${e.name}<i></i><br>${e.price?`<bdi dir="ltr">+${e.price}</bdi>`:'ببلاش'}</button><button class="less" aria-label="شيل ${e.name}"><em>−</em></button></div>`}).join('');$('.chips').scrollLeft=0}
function setCat(i,k=0){ci=i;ki=k;ex=[];size=1;G?.show(cat().id,cat().kinds.map(x=>x.id),k);paint()}
function setKind(i){ki=Math.max(0,Math.min(cat().kinds.length-1,i));G?.go(ki);paint()}
function mode(on,keep){
  making=on;$$('.br').forEach(e=>e.hidden=on);$('.mk').hidden=$('.mkb').hidden=!on;
  if(on){size=1;ex=[];grp=0;chips()}
  else if(!keep){ex.forEach(id=>G?.remove(id));ex=[]}
  G?.make(on);paint();
}
$('.tabs').onclick=e=>{const b=e.target.closest('button');if(b&&!busy&&+b.dataset.i!==ci)setCat(+b.dataset.i)};
$('.dots').onclick=e=>{const b=e.target.closest('button');if(b)setKind(+b.dataset.i)};
$('#mine').onclick=()=>mode(true);$('#back').onclick=()=>!busy&&mode(false);
$('.sizes').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;size=+b.dataset.i;G?.size(SIZES[size][1]);paint()};
$('.grp').onclick=e=>{const b=e.target.closest('button');if(b){grp=+b.dataset.i;chips();paint()}};
$('.chips').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;const c=cat(),x=c.extras.find(q=>q.id===b.parentElement.dataset.id),n=ex.filter(q=>q===x.id).length,less=b.className==='less';
  if(less?n:n&&!c.max){ex.splice(ex.lastIndexOf(x.id),1);G?.remove(x.id)}
  else if(!less&&n<(c.max||1)){if(ex.length>=(c.limit||99))return say('خلص، هيك بيوقع البرجر!');ex.push(x.id);G?.add(x.id,x)}paint()};
let st=0;const say=t=>{const d=$('#toast');d.textContent=t;d.classList.add('on');clearTimeout(st);st=setTimeout(()=>d.classList.remove('on'),1800)};
$('#bands').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;if(making)mode(false);setCat(+b.dataset.c,+b.dataset.k);$('#stage').scrollIntoView();mode(true)};
addEventListener('keydown',e=>{if(making||busy||$('#sheet').open||e.target.closest('input,textarea,button'))return;if(e.key==='ArrowLeft')setKind(ki+1);if(e.key==='ArrowRight')setKind(ki-1)});

/* سحب الأطباق */
{const s=$('#slot');let x0=0,x=0,id=null;
s.onpointerdown=e=>{if(busy||!G)return;id=e.pointerId;x0=x=e.clientX;s.setPointerCapture(id);G.S.drag=true};
s.onpointermove=e=>{if(e.pointerId!==id)return;G.drag(e.clientX-x);x=e.clientX};
s.onpointerup=s.onpointercancel=e=>{if(e.pointerId!==id)return;id=null;G.S.drag=false;if(making)return;const d=x-x0,r=s.getBoundingClientRect();if(Math.abs(d)>36)setKind(ki+Math.sign(d));else{if(Math.abs(d)<6&&e.type==='pointerup'){const p=(e.clientX-r.left)/r.width;if(p<.2&&ki<cat().kinds.length-1)return setKind(ki+1);if(p>.8&&ki)return setKind(ki-1);return mode(true)}G.go(ki)}}}

/* اسحب للسلة */
{const b=$('#slide');let x0=0,x=0,on=false,moved=false;const max=()=>b.clientWidth-64,set=v=>{x=v;b.style.setProperty('--x',v);b.style.setProperty('--o',1-v/max())};
b.onpointerdown=e=>{if(busy)return;on=true;moved=false;x0=e.clientX;b.classList.remove('back');b.setPointerCapture(e.pointerId)};
b.onpointermove=e=>{if(!on)return;const v=Math.max(0,Math.min(max(),x0-e.clientX));if(v>4)moved=true;set(v)};
b.onpointerup=b.onpointercancel=()=>{if(!on)return;on=false;b.classList.add('back');if(x>max()*.72){set(max());pack().then(()=>set(0))}else set(moved?0:46),moved||setTimeout(()=>set(0),260)};
b.onclick=e=>{if(e.detail===0&&!busy)pack()}}

async function pack(){
  if(busy)return;busy=true;const line={c:ci,k:ki,s:size,x:[...ex].sort(),q:1};
  $('#stage').classList.add('packing');
  try{if(G){const fly=await G.pack();$('#done').textContent='انحزمت بحب';$('#done').classList.add('on');await new Promise(r=>setTimeout(r,1200));$('#done').classList.remove('on');await fly()}}finally{
    const same=bag.find(b=>b.c===line.c&&b.k===line.k&&b.s===line.s&&b.x.join()===line.x.join());same?same.q++:bag.push(line);
    draw();const g=$('#bag');g.classList.remove('pop');g.offsetWidth;g.classList.add('pop');
    mode(false);$('#stage').classList.remove('packing');busy=false}
}

/* السلة */
const label=b=>{const c=MENU[b.c],L=c.extras.map(e=>[e.name,b.x.filter(x=>x===e.id).length]).filter(e=>e[1]).map(([n,q])=>n+(q>1?' ×'+q:''));return[...(c.nosize?[]:[SIZES[b.s][0]]),...L].join('، ')};
const text=()=>`طلب جديد – ${SHOP.name}\n`+bag.map(b=>`${b.q} × ${MENU[b.c].solo?'':MENU[b.c].name+' '}${MENU[b.c].kinds[b.k].name} ${label(b)&&`(${label(b)}) `}= ${cur(cost(b.c,b.k,b.s,b.x)*b.q)}`).join('\n')+`\nالمجموع: ${$('#sum').textContent}`+($('#note').value.trim()?`\nملاحظة: ${$('#note').value.trim()}`:'');
const link=()=>'https://wa.me/'+SHOP.whatsapp+'?text='+encodeURIComponent(text());
const sum=()=>bag.reduce((a,b)=>a+cost(b.c,b.k,b.s,b.x)*b.q,0);
window.Cart={count:()=>bag.length,total:sum,note:()=>$('#note').value.trim(),link,clear(){bag=[];$('#note').value='';draw()},
  lines:()=>bag.map(b=>({n:(MENU[b.c].solo?'':MENU[b.c].name+' ')+MENU[b.c].kinds[b.k].name,o:label(b),q:b.q,t:cost(b.c,b.k,b.s,b.x)*b.q,r:{c:MENU[b.c].id,k:MENU[b.c].kinds[b.k].id,s:b.s,x:b.x}})),
  /* المطبخ بيحسب الطلب من المنيو من جديد، عشان ما حدا يلعب بالسعر */
  honest(o){try{let t=0;for(const l of o.lines){const c=MENU.findIndex(m=>m.id===l.r.c),k=MENU[c].kinds.findIndex(x=>x.id===l.r.k),b={c,k,s:l.r.s,x:[...l.r.x],q:l.q};if(!SIZES[b.s]||(MENU[c].nosize&&b.s!==1)||!Number.isInteger(b.q)||b.q<1)return false;
    const p=cost(c,k,b.s,b.x)*b.q;if(p!==l.t||label(b)!==l.o||l.n!==(MENU[c].solo?'':MENU[c].name+' ')+MENU[c].kinds[k].name)return false;t+=p}return o.total===t+(o.how==='drop'?SHOP.delivery:0)}catch{return false}}};
function draw(){
  $('#count').textContent=bag.reduce((a,b)=>a+b.q,0);$('#empty').hidden=!!bag.length;$('#full').hidden=!bag.length;
  $('#items').innerHTML=bag.map((b,i)=>{const c=MENU[b.c],k=c.kinds[b.k],p=pics[c.id+k.id];return`<li style="--c:${c.bg}">${p?`<img src="${p}" alt="">`:'<span></span>'}<div><strong>${k.name}</strong><p>${label(b)}</p><p>${cur(cost(b.c,b.k,b.s,b.x)*b.q)}</p></div><div class="q"><button data-i="${i}" data-d="1" aria-label="زيد">+</button>${b.q}<button data-i="${i}" data-d="-1" aria-label="نقّص">−</button></div></li>`}).join('');
  $('#sum').textContent=cur(sum());save();
}
$('#items').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=bag[b.dataset.i];l.q+=+b.dataset.d;if(l.q<1)bag.splice(b.dataset.i,1);draw()};
$('#note').oninput=save;
$('#bag').onclick=()=>{draw();$('#sheet').showModal()};$('#close').onclick=()=>$('#sheet').close();$('#sheet').onclick=e=>{if(e.target===$('#sheet'))$('#sheet').close()};

paint();draw();
(async()=>{
  try{await Promise.race([document.fonts.load('130px Lalezar','لقمة'),new Promise(r=>setTimeout(r,2500))])}catch{}
  try{G=Food.start($('#cv'),SHOP.name);G.slot($('#slot'));setCat(ci,ki);window.__G=G}catch(e){console.error(e);G=null;return}
  /* صور المنيو من نفس المجسمات، وحدة وحدة */
  const todo=MENU.flatMap(c=>c.kinds.map(k=>[c.id,k.id]));
  const next=()=>{if(busy||G.S.drag||document.body.classList.contains('k'))return setTimeout(next,400);const t=todo.shift();if(!t)return draw();const n=t[0]+t[1];pics[n]=G.photo(...t);const s=$(`[data-pic="${n}"]`);if(s){const i=new Image;i.src=pics[n];i.alt='';s.replaceWith(i)}setTimeout(next,120)};
  setTimeout(next,1300);
})();
}
