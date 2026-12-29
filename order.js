/* الدفع + متابعة الطلب + شاشة المطبخ */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const cur=n=>(+n||0)+' '+SHOP.currency,digits=s=>s.replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).replace(/[^\d+]/g,'');
const HOW={dine:'جوا المطعم',pick:'استلام',drop:'توصيل'};
const where=o=>o.how==='dine'?'طاولة '+(+o.table||'؟'):HOW[o.how]||'';
const PAY=SHOP.pay.filter(p=>!p.transfer||p.to);
const payName=id=>SHOP.pay.find(p=>p.id===id)?.name||'';
const mem=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch{return null}};

/* ---------- الدفع ---------- */
const F={how:'dine',table:0,pay:'cash',name:'',phone:'',addr:'',ref:'',...mem('luqma-co')};
const step=n=>{['cart','co','ok'].forEach(x=>$('#st-'+x).hidden=x!==n);$('#sht').textContent={cart:'سلتك',co:'الدفع',ok:'طلبك'}[n];$('#cback').hidden=n!=='co';$('#sheet>div').scrollTop=0};
$('#tables').innerHTML=Array.from({length:SHOP.tables},(_,i)=>`<button type="button" data-t="${i+1}">${i+1}</button>`).join('');
$('#pays').innerHTML=PAY.map(p=>`<button type="button" data-p="${p.id}"><b>${p.name}</b><span></span></button>`).join('');
const fee=()=>F.how==='drop'?SHOP.delivery:0;
function form(){
  mem('luqma-co',{...F,ref:''});
  $$('#how button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.h===F.how));
  $$('#tables button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===F.table));
  $('#f-table').hidden=F.how!=='dine';$('#f-who').hidden=F.how==='dine';$('#f-addr').hidden=F.how!=='drop';
  const p=PAY.find(x=>x.id===F.pay)||PAY[0];F.pay=p.id;
  $$('#pays button').forEach(b=>{const q=PAY.find(x=>x.id===b.dataset.p);b.setAttribute('aria-pressed',q===p);b.querySelector('span').textContent=q.to?'حوّل هلأ':{dine:'عند الكاشير',pick:'لما تستلم',drop:'للسائق'}[F.how]});
  $('#f-ref').hidden=!p.to;$('#payto').textContent=p.to||'';$('#paysum').textContent=$('#cosum').textContent=cur(Cart.total()+fee());
  $('#feeline').hidden=!fee();$('#fee').textContent=cur(fee());
  $('#go').textContent=p.to?'حوّلت، ابعت الطلب':'ابعت للمطبخ';
}
for(const k of['name','phone','addr','ref']){$('#c-'+k).value=F[k];$('#c-'+k).oninput=e=>{F[k]=e.target.value;$('#err').textContent='';mem('luqma-co',{...F,ref:''})}}
$('#pay').onclick=()=>{form();$('#err').textContent='';step('co')};$('#cback').onclick=()=>step('cart');
$('#how').onclick=e=>{const b=e.target.closest('button');if(b){F.how=b.dataset.h;$('#err').textContent='';form()}};
$('#tables').onclick=e=>{const b=e.target.closest('button');if(b){F.table=+b.dataset.t;$('#err').textContent='';form()}};
$('#pays').onclick=e=>{const b=e.target.closest('button');if(b){F.pay=b.dataset.p;form()}};
$('#cpnum').onclick=async()=>{let ok=1;try{await navigator.clipboard.writeText($('#payto').textContent)}catch{ok=0}$('#cpnum').textContent=ok?'انتسخ':'انسخه بإيدك';setTimeout(()=>$('#cpnum').textContent='انسخ الرقم',1600)};
const wrong=()=>{
  if(F.how==='dine')return F.table?0:['اختار رقم طاولتك','#tables button'];
  if(!F.name.trim())return['اكتب اسمك','#c-name'];
  if(digits(F.phone).length<9)return['اكتب رقم جوال صحيح','#c-phone'];
  if(F.how==='drop'&&!F.addr.trim())return['اكتب عنوان التوصيل','#c-addr'];
};
let sending=false,pend=null;
$('#coform').onsubmit=async e=>{e.preventDefault();if(sending||!Cart.count())return;
  const p=PAY.find(x=>x.id===F.pay),w=wrong()||(p.to&&F.ref.trim().length<3?['اكتب اسم المحوّل أو رقم الحوالة','#c-ref']:0);
  if(w){$('#err').textContent=w[0];$(w[1]).focus();return}
  sending=true;$('#go').disabled=true;$('#go').textContent='عم نبعت الطلب…';$('#err').textContent='';$('#failwa').hidden=true;
  const sig=JSON.stringify([Cart.lines(),F]);if(!pend||pend.sig!==sig)pend={sig,id:[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('')};
  try{
    const out=F.how!=='dine',o={at:Date.now(),how:F.how,table:out?0:F.table,name:out?F.name.trim().slice(0,60):'',phone:out?digits(F.phone).slice(0,16):'',addr:F.how==='drop'?F.addr.trim().slice(0,200):'',note:Cart.note().slice(0,300),pay:p.id,paid:false,ref:p.to?F.ref.trim().slice(0,60):'',status:p.to?'hold':'new',lines:Cart.lines(),fee:fee(),total:Cart.total()+fee()};
    o.no=await Store.put(pend.id,o);const id=pend.id;mem('luqma-last',{id,o});pend=null;F.ref='';$('#c-ref').value='';Cart.clear();track({...o,id},true);step('ok');
  }catch(x){console.warn(x);$('#err').textContent=(Store.ready?'الطلب ما وصل للمطبخ. جرّب كمان مرة، أو ابعته واتساب.':'الطلب من الموقع لسا مش مفعّل. ابعته واتساب.');$('#failwa').href=Cart.link();$('#failwa').hidden=false}
  sending=false;$('#go').disabled=false;form();
};

/* ---------- متابعة الطلب ---------- */
const STEP=o=>({hold:0,new:1,cook:2,ready:3,done:3}[o.status]??0);
const SAY=o=>o.status==='no'?(payName(o.pay)&&o.ref?'ما قدرنا نأكد الدفعة، احكي مع الكاشير':'انلغى الطلب، احكي مع الكاشير'):({hold:'عم نتأكد من الحوالة',new:'وصل المطبخ',cook:'عم ينطبخ',ready:{dine:'جاهز، جاي ع طاولتك',pick:'جاهز، تعال استلمه',drop:'جاهز، السائق رح يستلمه'}[o.how],done:{dine:'صحتين!',pick:'صحتين!',drop:'طلع مع السائق'}[o.how]}[o.status]||'');
let off=null;
function track(o,live){
  const L=$('#live');L.hidden=o.status==='done'||o.status==='no';L.textContent=`طلب ${+o.no||''}: ${{hold:'بنتأكد',new:'وصل',cook:'عم ينطبخ',ready:'جاهز'}[o.status]||''}`;
  $('#t-no').textContent=o.no;$('#t-where').textContent=where(o);$('#t-say').textContent=SAY(o);
  $('#t-lines').innerHTML=(o.lines||[]).map(l=>`<li><b>${+l.q||1}×</b><span>${esc(l.n)}${l.o?`<small>${esc(l.o)}</small>`:''}</span><i>${cur(l.t)}</i></li>`).join('');
  $('#t-total').textContent=cur(o.total);$('#t-pay').textContent=payName(o.pay)+(o.paid?'، مدفوع':o.status==='hold'?'، بانتظار التأكيد':'، لسا ما اندفع');
  $$('#t-bar i').forEach((b,i)=>b.classList.toggle('on',i<STEP(o)));
  if(live){off?.();off=Store.one(o.id,x=>track(x))}
}
{const l=mem('luqma-last');if(l?.o&&Date.now()-l.o.at<6*36e5)track({...l.o,id:l.id},true)}
$('#live').onclick=()=>{step('ok');$('#sheet').showModal()};
$('#bag').addEventListener('click',()=>step('cart'));
$('#again').onclick=()=>$('#sheet').close();

/* ---------- المطبخ ---------- */
const COL=[['hold','بنتأكد من الدفع'],['new','جديد'],['cook','عم ينطبخ'],['ready','جاهز']];
const NEXT={hold:['new','وصلت الحوالة'],new:['cook','ابدأ التحضير'],cook:['ready','صار جاهز']};
let orders=[],kOn=false,seen=null,snd=null,shown='';
$('#rail').innerHTML=COL.map(([k,n])=>`<div class="col" data-k="${k}"><h2>${n} <b></b></h2><div class="tk"></div></div>`).join('');
const age=o=>Math.max(0,Math.floor((Date.now()-o.at)/6e4));
const ago=o=>{const m=age(o);return m<1?'هلأ':m<60?`${m} د`:`${Math.floor(m/60)} س ${m%60} د`};
const last=o=>({dine:'تقدّم ع الطاولة',pick:'استلمه الزبون',drop:'طلع مع السائق'})[o.how];
function ticket(o,fresh){const n=NEXT[o.status];return`<article class="${Object.hasOwn(HOW,o.how)?'t-'+o.how:''} ${fresh?'fresh':''}" data-id="${esc(o.id)}"><header><strong>${+o.no||''}</strong><span>${esc(where(o))}</span><time>${ago(o)}</time></header>
<ul>${(o.lines||[]).map(l=>`<li><b>${+l.q||1}</b><span>${esc(l.n)}${l.o?`<small>${esc(l.o)}</small>`:''}</span></li>`).join('')}</ul>
${Cart.honest(o)?'':'<p class="nt">السعر مش مطابق للمنيو، راجعه قبل ما تبدا</p>'}${o.note?`<p class="nt">${esc(o.note)}</p>`:''}${o.name?`<p>${esc(o.name)} <bdi dir="ltr">${esc(o.phone)}</bdi>${o.addr?'<br>'+esc(o.addr):''}</p>`:''}
<p class="py">${cur(o.total)}، ${esc(payName(o.pay))}${o.ref?` (${esc(o.ref)})`:''}${o.paid?'، مدفوع':o.status==='hold'?'':` <button data-a="paid">قبضت المصاري</button>`}</p>
<footer><button class="nx" data-a="next">${n?n[1]:last(o)}</button><button data-a="no">${o.status==='hold'?'ما وصلت':'إلغاء'}</button></footer></article>`}
function kitchen(){
  const live=orders.filter(o=>COL.some(c=>c[0]===o.status)).sort((a,b)=>a.at-b.at);
  const sig=JSON.stringify(live.map(o=>[o.id,o.status,o.paid]));
  if(sig!==shown){shown=sig;COL.forEach(([k])=>{const L=live.filter(o=>o.status===k),c=$(`.col[data-k="${k}"]`);c.querySelector('b').textContent=L.length||'';c.classList.toggle('none',!L.length);c.querySelector('.tk').innerHTML=L.map(o=>ticket(o,seen&&!seen.has(o.id))).join('')||'<p class="zero">فاضي</p>'})}
  const inn=live.filter(o=>o.status==='new'||o.status==='hold');if(seen&&inn.some(o=>!seen.has(o.id)))ring();seen=new Set(orders.map(o=>o.id));
  const paid=orders.filter(o=>o.paid&&o.status!=='no'),d=orders.filter(o=>o.status==='done');$('#kstat').textContent=`آخر 24 ساعة: تسلّم ${d.length}، والمقبوض ${cur(paid.reduce((a,o)=>a+(+o.total||0),0))}`;
}
function ring(){if(!snd)return;[0,.18,.36].forEach((t,i)=>{const o=snd.createOscillator(),g=snd.createGain();o.frequency.value=[784,988,1319][i];o.connect(g).connect(snd.destination);const s=snd.currentTime+t;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.35,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.5);o.start(s);o.stop(s+.55)})}
$('#bell').onclick=()=>{if(snd){snd.close();snd=null}else{snd=new(window.AudioContext||window.webkitAudioContext)();ring()}$('#bell').textContent=snd?'الجرس شغّال':'شغّل الجرس';$('#bell').setAttribute('aria-pressed',!!snd)};
let undo=null,ut=0;
const change=async(o,f)=>{const old={status:o.status,paid:o.paid};$('#kmsg').textContent='';try{await Store.patch(o.id,f);undo=()=>Store.patch(o.id,old);$('#undo').hidden=false;clearTimeout(ut);ut=setTimeout(()=>$('#undo').hidden=true,8000)}catch{$('#kmsg').textContent='ما انحفظ التغيير. تأكد من النت وجرّب كمان مرة.'}};
$('#undo').onclick=()=>{$('#undo').hidden=true;undo?.().catch(()=>$('#kmsg').textContent='ما زبط التراجع.')};
$('#rail').onclick=async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const o=orders.find(x=>x.id===b.closest('article').dataset.id);if(!o)return;b.disabled=true;
  if(b.dataset.a==='next')await change(o,o.status==='hold'?{status:'new',paid:true}:{status:NEXT[o.status]?.[0]||'done'});
  else if(b.dataset.a==='paid')await change(o,{paid:true});
  else await change(o,{status:'no'});
  b.disabled=false};
let stop=null,tick=0;
function stopKitchen(){stop?.();stop=null;clearInterval(tick);kOn=false;orders=[];seen=null;shown='';undo=null;$('#undo').hidden=true;$$('.tk').forEach(e=>e.textContent='');$('#kstat').textContent=$('#kmsg').textContent='';if(snd)$('#bell').click()}
function startKitchen(){if(kOn)return;kOn=true;let ok=false;$('#kmsg').textContent='عم نوصل بالطلبات…';const slow=setTimeout(()=>{if(!ok)$('#kmsg').textContent='لسا ما وصلنا للطلبات. تأكد من النت.'},10000);
  stop=Store.all((a,sure)=>{orders=a;if(sure){ok=true;clearTimeout(slow);$('#kmsg').textContent=''}kitchen()},e=>{clearTimeout(slow);stopKitchen();$('#kmsg').textContent=e?.code==='permission-denied'?'هاد الحساب مش مصرّح إله يشوف الطلبات.':'انقطع الاتصال بالطلبات. سكّر الصفحة وافتحها من جديد.'});
  tick=setInterval(()=>{$$('#rail article').forEach(a=>{const o=orders.find(x=>x.id===a.dataset.id);if(o){const t=a.querySelector('time');t.textContent=ago(o);t.classList.toggle('late',age(o)>=SHOP.late&&o.status!=='ready')}})},5000)}
/* ---------- دخول الموظفين ---------- */
let gate='',onK=false,watch=null;
const show=(g,msg='')=>{gate=g;const open=g==='open';$('#gate').hidden=open;$('#desk').hidden=!open;if(open)return;
  $('#gt').textContent={load:'لحظة…',off:'المطبخ لسا مش موصول',enter:'دخول الموظفين',change:'غيّر كلمة السر'}[g];
  $('#gform').hidden=g==='load'||g==='off';$('#l-mail').hidden=g!=='enter';$('#l-old').hidden=$('#l-two').hidden=$('#gcancel').hidden=g!=='change';
  $('#l-one b').textContent=g==='enter'?'كلمة السر':'كلمة السر الجديدة (8 خانات أو أكثر)';$('#g-one').autocomplete=g==='enter'?'current-password':'new-password';$('#gok').textContent=g==='enter'?'ادخل':'احفظ';
  $('#gerr').textContent=msg;['old','one','two'].forEach(k=>$('#g-'+k).value='')};
function openGate(){if(!Store.ready)return show('off','لازم تعبّي بيانات Firebase بملف config.js');
  if(!watch){show('load');watch=Store.onUser(u=>{if(!onK)return;if(u){show('open');startKitchen()}else{stopKitchen();show('enter')}})}else{const u=firebase.auth().currentUser;show(u?'open':'enter');if(u)startKitchen()}}
$('#gcancel').onclick=()=>show('open');$('#chg').onclick=()=>show('change');$('#lockit').onclick=()=>Store.logout();
const why=e=>({'auth/too-many-requests':'محاولات كتير غلط. استنى شوي وجرّب كمان مرة.','auth/network-request-failed':'تأكد من النت وجرّب كمان مرة.','auth/weak-password':'كلمة السر ضعيفة، اختار وحدة أقوى.'}[e?.code]||(e?.message==='timeout'?'النت بطيء، جرّب كمان مرة.':String(e?.code).startsWith('auth/')?'الإيميل أو كلمة السر غلط.':'صار خطأ، جرّب كمان مرة.'));
$('#gform').onsubmit=async e=>{e.preventDefault();const one=$('#g-one').value,bad=t=>$('#gerr').textContent=t;bad('');
  if(gate==='change'){if(one.length<8)return bad('كلمة السر لازم تكون 8 خانات أو أكثر.');if(one!==$('#g-two').value)return bad('الكلمتين مش زي بعض.')}
  $('#gok').disabled=true;
  try{if(gate==='enter')await Store.login($('#g-mail').value.trim(),one);else{await Store.changePass($('#g-old').value,one);show('open');$('#kmsg').textContent='تغيّرت كلمة السر.'}}catch(x){console.warn(x?.code);bad(why(x))}
  $('#gok').disabled=false};
function route(){const h=location.hash,k=h==='#kitchen',t=h.match(/^#table-(\d+)$/);onK=k;document.body.classList.toggle('k',k);$('#kitchen').hidden=!k;
  if(k){if($('#sheet').open)$('#sheet').close();if(!kOn)openGate();scrollTo(0,0)}else stopKitchen()
  if(t&&+t[1]>=1&&+t[1]<=SHOP.tables){F.how='dine';F.table=+t[1];form()}}
addEventListener('hashchange',route);form();route();
}
