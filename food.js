/* 3D food, drawn in code with three.js. window.Food is used by app.js */
{
const V=THREE.Vector3, PI=Math.PI, TAU=PI*2;
THREE.ColorManagement.legacyMode=false;
let seed=7;
const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+(b-a)*rnd();
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function noise(x,y,z=0){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;
  u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  const L=(c)=>mix(mix(hash(i,j,c),hash(i+1,j,c),u),mix(hash(i,j+1,c),hash(i+1,j+1,c),u),v);
  return mix(L(k),L(k+1),w);
}
const fbm=(x,y,z=0)=>noise(x,y,z)*.55+noise(x*2.1,y*2.1,z*2.1+9)*.3+noise(x*4.3,y*4.3,z*4.3+5)*.15;
const C=h=>new THREE.Color(h);
const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.6,metalness:0,...o});
const VM=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,...o});
const mesh=(g,m)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=true;return x};

/* move every vertex by fn(v) and colour it with col(v) */
function shape(g,fn,col){
  const p=g.attributes.position,v=new V(),c=col&&new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);if(fn)fn(v);p.setXYZ(i,v.x,v.y,v.z);if(col)col(v).toArray(c,i*3)}
  if(col)g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.computeVertexNormals();return g;
}
function lathe(pts,seg,n,fn,col){
  const pp=new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(n).map(p=>(p.x=Math.max(p.x,.0001),p));
  const g=shape(new THREE.LatheGeometry(pp,seg),fn,col),N=g.attributes.normal,P=pp.length;
  for(let j=0;j<P;j++){const a=new V().fromBufferAttribute(N,j),b=new V().fromBufferAttribute(N,seg*P+j);a.add(b).normalize();N.setXYZ(j,a.x,a.y,a.z);N.setXYZ(seg*P+j,a.x,a.y,a.z)}
  return g;
}
const tmp=new THREE.Color();
const ramp=(a,b,t)=>tmp.copy(a).lerp(b,clamp(t));
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function pixels(n,fn){return canvas(n,n,(x)=>{const d=x.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const c=fn(i/n,j/n),k=(j*n+i)*4;d.data[k]=c[0];d.data[k+1]=c[1];d.data[k+2]=c[2];d.data[k+3]=255}x.putImageData(d,0,0)})}
const m3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const memo={};const once=(k,f)=>memo[k]||(memo[k]=f());

/* round slice: a thin cylinder with a painted face */
function slice(r,h,side,draw,seg=36){
  const t=canvas(256,256,(x)=>{x.translate(128,128);draw(x)}),f=new THREE.MeshStandardMaterial({map:t,roughness:.35});
  return [new THREE.CylinderGeometry(r,r*.97,h,seg),[M(side,{roughness:.35}),f,f]];
}
const disc=(x,r,c)=>{x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()};
const citrus=(skin,pith,flesh,lite)=>x=>{disc(x,128,skin);disc(x,117,pith);for(let i=0;i<9;i++){x.save();x.rotate(i*TAU/9);const g=x.createRadialGradient(0,0,10,0,0,108);g.addColorStop(0,lite);g.addColorStop(1,flesh);x.fillStyle=g;x.beginPath();x.moveTo(0,12);x.lineTo(-33,92);x.quadraticCurveTo(0,122,33,92);x.closePath();x.fill();x.restore()}};
function leafGeo(L,W,a,b){
  return shape(new THREE.PlaneGeometry(W,L,8,14).rotateX(-PI/2),v=>{const t=v.z/L+.5,w=Math.pow(Math.sin(PI*clamp(t*.94+.03)),.75);const u=v.x/(W/2);v.x*=w;v.y=.04+Math.abs(u)*w*W*.2+Math.sin(t*PI)*L*.13+Math.sin(t*17)*.012*Math.abs(u)},
    v=>ramp(C(a),C(b),Math.abs(v.x)/(W*.5)+noise(v.x*9,v.z*9)*.4));
}
const lump=(r,det,amp,f,sc,a,b,k=1)=>shape(new THREE.SphereGeometry(r,det,Math.round(det*.7)),v=>{const n=fbm(v.x*f+k,v.y*f,v.z*f);v.multiplyScalar(1+(n-.5)*amp);v.x*=sc[0];v.y*=sc[1];v.z*=sc[2]},v=>ramp(C(a),C(b),ss(.3,.7,fbm(v.x*f*1.4+k+3,v.y*f*1.4,v.z*f*1.4))));

/* ingredient -> [geometry, material]; each lies flat around y=0 */
const ING={
  tomato:()=>slice(.34,.07,'#c81e12',x=>{disc(x,128,'#c4180d');disc(x,116,'#ee5236');for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);x.fillStyle='#c22312';x.beginPath();x.ellipse(0,66,25,35,0,0,TAU);x.fill();x.fillStyle='#f6cf7a';for(let k=0;k<5;k++){x.beginPath();x.ellipse(-13+k*6.5,52+(k%2)*24,3.4,6,0,0,TAU);x.fill()}x.restore()}disc(x,20,'#f58a6b')}),
  olive:()=>[new THREE.TorusGeometry(.105,.052,12,24).rotateX(PI/2).scale(1,1.15,1),M('#1d1a22',{roughness:.22})],
  pepperoni:()=>slice(.3,.05,'#8d1a10',x=>{disc(x,128,'#8f1c10');disc(x,118,'#c5341f');for(let i=0;i<110;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*112;x.fillStyle=rnd()<.5?'#e2694a':'#9d2212';x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,rr(2,7),0,TAU);x.fill()}}),
  mushroom:()=>{const s=new THREE.Shape();s.moveTo(-.08,-.24);s.quadraticCurveTo(-.05,-.08,-.07,0);s.quadraticCurveTo(-.3,-.06,-.29,.07);s.quadraticCurveTo(-.22,.27,0,.27);s.quadraticCurveTo(.22,.27,.29,.07);s.quadraticCurveTo(.3,-.06,.07,0);s.quadraticCurveTo(.05,-.08,.08,-.24);s.closePath();return[new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.015,bevelSegments:2,curveSegments:10}).rotateX(-PI/2),[M('#ecd9b8'),M('#8d6239')]]},
  basil:()=>[leafGeo(.62,.4,'#2f8a24','#14590f'),VM({side:THREE.DoubleSide,roughness:.42})],
  mint:()=>[leafGeo(.6,.36,'#5fc23a','#2b8f27'),VM({side:THREE.DoubleSide,roughness:.5})],
  mozz:()=>[lump(.27,22,.55,4,[1.15,.17,1.1],'#fff6e0','#efcf92'),VM({roughness:.3})],
  corn:()=>[lump(.085,10,.3,7,[1,.8,1.15],'#ffd23a','#f5a90c'),VM({roughness:.3})],
  chili:()=>[new THREE.TorusGeometry(.12,.038,10,22).rotateX(PI/2).scale(1,1.4,1),M('#d8160c',{roughness:.25})],
  pepper:()=>[new THREE.TorusGeometry(.22,.045,8,22,PI*1.1).rotateX(PI/2).scale(1,1.4,1),M('#3f9d2a',{roughness:.3})],
  onion:()=>[new THREE.TorusGeometry(.26,.035,8,32).rotateX(PI/2).scale(1,1.5,1),M('#d9a3cf',{roughness:.3})],
  fries:()=>[shape(new THREE.BoxGeometry(.15,.15,1,3,3,8),v=>{v.x+=(noise(v.z*3,1)-.5)*.1},v=>ramp(C('#ffd267'),C('#e39a26'),noise(v.x*9,v.y*9,v.z*4))),VM({roughness:.55})],
  turnip:()=>[new THREE.BoxGeometry(.13,.13,.7,2,2,5),M('#e2256f',{roughness:.25})],
  pickle:()=>slice(.27,.07,'#4e7a1d',x=>{disc(x,128,'#3f6d18');disc(x,114,'#b9c95a');disc(x,80,'#d3da82');x.fillStyle='#eef0bd';for(let i=0;i<14;i++){x.save();x.rotate(i*TAU/14);x.beginPath();x.ellipse(0,54+(i%2)*10,4,11,0,0,TAU);x.fill();x.restore()}}),
  chicken:()=>[lump(.24,14,1.1,5,[1.7,.42,.62],'#d98f3c','#74330c'),VM({roughness:.5})],
  meat:()=>[lump(.24,14,1.1,5,[1.7,.42,.62],'#8d4522','#3d190a'),VM({roughness:.45})],
  falafel:()=>[lump(.34,26,.5,11,[1,.86,1],'#a8662a','#5c3010'),VM({roughness:.85})],
  shred:()=>[shape(new THREE.PlaneGeometry(.2,.7,3,8).rotateX(-PI/2),v=>{v.y=Math.sin(v.z*7)*.09+Math.sin(v.x*20)*.03},v=>ramp(C('#a9d94f'),C('#4f9e25'),Math.abs(v.x)*8)),VM({side:THREE.DoubleSide})],
  garlic:()=>[lump(.2,18,.5,5,[1.5,.6,1],'#fffdf4','#fbf1d8'),VM({roughness:.25})],
  strawberry:()=>[shape(new THREE.SphereGeometry(.27,34,28),v=>{const t=v.y/.27;const k=t<0?1+t*.6:1;v.x*=k;v.z*=k;v.y*=t<0?1.4:.8},v=>v.y>.13&&noise(Math.atan2(v.z,v.x)*2.5,1)>v.y*3-.25?tmp.set('#4f9e25'):ramp(C('#e3122c'),C('#ffd9a0'),noise(v.x*26,v.y*20,v.z*26)>.83?.9:0)),VM({roughness:.42})],
  lemon:()=>slice(.36,.08,'#f2c40f',citrus('#f6c913','#fff8d2','#f3cf2c','#fdf0a0')),
  orange:()=>slice(.4,.08,'#ef7d0c',citrus('#f0800d','#ffe9c2','#f98a12','#ffc062')),
  ice:()=>[new THREE.BoxGeometry(.42,.42,.42,1,1,1),new THREE.MeshStandardMaterial({color:'#f4fbff',transparent:true,opacity:.62,roughness:.08})],
};
const ing=k=>once('i:'+k,ING[k]);
const piece=k=>mesh(...ing(k));
function inst(k,list){const[g,m]=ing(k),im=new THREE.InstancedMesh(g,m,list.length),o=new THREE.Object3D();list.forEach((f,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.setScalar(1);f(o);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;return im}

/* tweens */
const T=[];let calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const E={out:t=>1-Math.pow(1-t,3),io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,in:t=>t*t,back:t=>1+2.7*Math.pow(t-1,3)+1.7*Math.pow(t-1,2),bounce:t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.94:n*(t-=2.625/d)*t+.985}};
const tw=(d,fn,ease='out',delay=0)=>new Promise(res=>T.push({d:calm?.01:d,fn,e:E[ease],t:calm?0:-delay,res}));
const step=dt=>{for(const x of[...T]){x.t+=dt;if(x.t<0)continue;const k=Math.min(1,x.t/x.d);x.fn(x.e(k));if(k===1){T.splice(T.indexOf(x),1);x.res()}}};

/* extras as loose falling pieces */
function dropper(root,spots){
  const on={};
  return{
    add(id,cfg){const g=new THREE.Group();root.add(g);on[id]=g;
      spots(cfg).forEach((s,i)=>{const p=piece(cfg.ing);p.scale.setScalar(s.s||1);p.position.set(s.x,99,s.z);p.visible=false;g.add(p);const spin=rr(-5,5);
        tw(.75,t=>{p.visible=true;p.position.y=mix(s.y+5.5,s.y,t);const k=1-t;p.rotation.set((s.rx||0)+spin*k,s.ry||0,(s.rz||0)+spin*.6*k)},'bounce',i*.035)})},
    remove(id){const g=on[id];if(!g)return;delete on[id];g.children.forEach((p,i)=>{const y=p.position.y,s=p.scale.x;tw(.35,t=>{p.position.y=y+t*2;p.scale.setScalar(Math.max(.001,s*(1-t)))},'in',i*.012)});tw(.9,()=>{}).then(()=>root.remove(g))}
  };
}
const spiral=(n,R,off=0)=>Array.from({length:n},(_,i)=>{const r=R*Math.sqrt((i+.6)/n),a=i*2.39996+off;return[Math.cos(a)*r+rr(-.08,.08),Math.sin(a)*r+rr(-.08,.08)]});

/* pizza */
const wood=()=>once('wood',()=>{const t=pixels(256,(u,v)=>{const g=noise(u*2.2+noise(u*3,v*.8)*.8,v*30)*.6+noise(u*5,v*90)*.4;return m3([72,36,17],[142,82,42],g)});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.2,.2);return M('#fff',{map:t,roughness:.55})});
function board(){const s=new THREE.Shape(),a=.17;s.absarc(0,0,2.38,a,TAU-a,false);s.quadraticCurveTo(2.7,-.24,3,-.22);s.lineTo(3.5,-.27);s.absarc(3.5,0,.27,-PI/2,PI/2,false);s.lineTo(3,.22);s.quadraticCurveTo(2.7,.24,2.345,.4);const h=new THREE.Path();h.absarc(3.5,0,.1,0,TAU,true);s.holes.push(h);
  const b=mesh(once('board',()=>new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3,curveSegments:64}).rotateX(-PI/2).translate(0,.05,0)),wood());b.rotation.y=-.85;return b}
const crust=()=>once('crust',()=>[lathe([[0,0],[1.2,0],[1.9,.01],[2.08,.09],[2.13,.22],[2.03,.37],[1.88,.38],[1.74,.27],[1.62,.18],[.8,.17],[0,.17]],150,46,v=>{const r=Math.hypot(v.x,v.z);if(r>1.5){const n=fbm(v.x*2.2,v.y*2,v.z*2.2)-.5,k=ss(1.5,1.9,r);v.x*=1+n*.1*k;v.z*=1+n*.1*k;v.y*=1+n*.75*k}},
  v=>{const n=fbm(v.x*2.6+4,v.y*3,v.z*2.6),h=ss(.05,.36,v.y);ramp(C('#eab766'),C('#b05f18'),h*.8+n*.5-.1);const ch=ss(.54,.68,fbm(v.x*3.6,v.y*5+8,v.z*3.6))*h;return tmp.lerp(C('#3a1808'),ch*.9)}),VM({roughness:.75})]);
function topping(kind){
  const p={margherita:{s:[190,32,12],c:[250,226,168],k:.6},pepperoni:{s:[198,52,18],c:[250,205,110],k:.42},veggie:{s:[205,74,26],c:[253,224,140],k:.44}}[kind];
  const t=pixels(360,(u,v)=>{const x=u*9,y=v*9,r=Math.hypot(u-.5,v-.5)*2,n=fbm(x,y,p.k*20),ch=ss(p.k-.05,p.k+.09,n)*(1-ss(.88,.98,r));
    let c=m3(p.s,m3(p.s,[120,16,4],.6),noise(x*3,y*3));c=m3(c,p.c,ch);const br=ss(.62,.78,fbm(x*1.8+30,y*1.8))*ch;c=m3(c,[196,112,36],br*.8);return m3(c,[255,250,230],ss(.86,.95,noise(x*9,y*9))*.25)});
  const R=1.78,g=new THREE.PlaneGeometry(1,1,40,90),P=g.attributes.position,U=g.attributes.uv,N=[];
  for(let i=0;i<P.count;i++){const r=(P.getX(i)+.5)*R,a=(P.getY(i)+.5)*TAU,x=Math.cos(a)*r,z=Math.sin(a)*r;P.setXYZ(i,x,.2+fbm(x*2.2,z*2.2,3)*.09-ss(1.68,1.78,r)*.04,z);U.setXY(i,x/R/2+.5,z/R/2+.5);N.push(0,1,0)}
  g.computeVertexNormals();return mesh(g,new THREE.MeshStandardMaterial({map:t,bumpMap:t,bumpScale:.03,roughness:.36,side:THREE.DoubleSide}));
}
function pizza(kind){
  const g=new THREE.Group(),food=new THREE.Group(),b=board();g.add(b,food);food.position.y=.2;food.add(mesh(...crust()),topping(kind));
  const put=(k,n,R,y=.27,s=1,o=0,tilt=.12)=>food.add(inst(k,spiral(n,R,o).map(([x,z])=>q=>{q.position.set(x,y,z);q.rotation.set(rr(-tilt,tilt),rnd()*TAU,rr(-tilt,tilt));q.scale.setScalar(s*rr(.88,1.12))})));
  if(kind==='margherita'){put('mozz',15,1.5,.28,1);put('basil',9,1.3,.31,1,1)}
  if(kind==='pepperoni'){put('pepperoni',19,1.52,.28,1);put('basil',3,.9,.32,.7,2)}
  if(kind==='veggie'){put('mushroom',12,1.5,.29);put('pepper',10,1.4,.32,1,1);put('olive',16,1.5,.32,1,2);put('tomato',7,1.3,.29,.8,3)}
  const d=dropper(food,c=>spiral(c.n,1.5,rnd()*6).map(([x,z])=>({x,z,y:.35,ry:rnd()*TAU,rx:rr(-.15,.15),rz:rr(-.15,.15),s:c.s})));
  return{g,food,board:b,...d};
}

/* burger */
const BUN=['#f3c987','#b5621c'];
const LAY={
  bot:()=>[.36,mesh(...once('bot',()=>[lathe([[0,0],[.8,0],[1.12,.05],[1.24,.2],[1.2,.34],[1,.36],[0,.36]],70,26,null,v=>ramp(C('#f7dfae'),C('#c57a2b'),ss(1.05,1.22,Math.hypot(v.x,v.z))*(1-ss(.28,.36,v.y)))),VM({roughness:.6})]))],
  top:()=>{const g=new THREE.Group();g.add(mesh(...once('top',()=>[lathe([[0,0],[1,0],[1.22,.04],[1.3,.2],[1.2,.5],[.88,.78],[.45,.92],[0,.96]],80,36,v=>{const n=noise(v.x*1.6,v.y,v.z*1.6)-.5;v.y*=1+n*.06},v=>ramp(C(BUN[0]),C(BUN[1]),ss(.02,.45,v.y)+(noise(v.x*3,v.y*3,v.z*3)-.5)*.3)),VM({roughness:.32})])));
    const sg=once('ses',()=>new THREE.SphereGeometry(.05,8,6).scale(.62,.5,1)),im=new THREE.InstancedMesh(sg,once('sesm',()=>M('#fff0c9',{roughness:.4})),80),o=new THREE.Object3D();
    for(let i=0;i<80;i++){const r=Math.sqrt((i+.5)/80)*1.02,a=i*2.4+rr(-.2,.2),y=.965*Math.sqrt(1-Math.pow(r/1.32,2.3));o.position.set(Math.cos(a)*r,y,Math.sin(a)*r);o.lookAt(o.position.x*2.2,y*2.2,o.position.z*2.2);o.rotateX(PI/2);o.rotateY(rnd()*6);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;g.add(im);return[.96,g]},
  patty:()=>[.34,mesh(...once('patty',()=>[lathe([[0,0],[1,0],[1.24,.08],[1.28,.18],[1.22,.3],[1,.36],[0,.34]],110,34,v=>{const n=fbm(v.x*5,v.y*7,v.z*5)-.5;v.x*=1+n*.14;v.z*=1+n*.14;v.y+=n*.09},v=>ramp(C('#7c4120'),C('#2c1307'),ss(.3,.68,fbm(v.x*6,v.y*8,v.z*6+2)))),VM({roughness:.55})]))],
  crispy:()=>[.44,mesh(...once('crispy',()=>[lathe([[0,0],[1,0],[1.3,.1],[1.36,.22],[1.28,.38],[1,.46],[0,.44]],130,38,v=>{const n=fbm(v.x*6,v.y*8,v.z*6)-.5;v.x*=1+n*.28;v.z*=1+n*.28;v.y+=n*.2},v=>ramp(C('#f2aa3c'),C('#a5530f'),ss(.32,.7,fbm(v.x*7,v.y*9,v.z*7+2)))),VM({roughness:.75})]))],
  cheese:()=>[.06,mesh(...once('cheese',()=>[shape(new THREE.PlaneGeometry(2.3,2.3,34,34).rotateX(-PI/2).rotateY(PI/4),v=>{const r=Math.hypot(v.x,v.z),e=Math.max(0,r-1.16);v.y=.05-Math.pow(e,1.15)*1.25;const k=r>1.2?(1.2+e*.28)/r:1;v.x*=k;v.z*=k}),M('#ffae12',{roughness:.3,side:THREE.DoubleSide})]))],
  mozza:()=>{const[h,o]=LAY.cheese();o.material=once('mozza',()=>M('#fff3d6',{roughness:.32,side:THREE.DoubleSide}));return[h,o]},
  halloumi:()=>{const g=new THREE.Group(),m=once('hal',()=>{const t=pixels(128,(u,v)=>m3([255,240,205],[164,92,34],ss(.62,.8,Math.sin((u+v)*30)*.5+.5)*.8*ss(.3,.5,noise(u*9,v*9)+.2)));return M('#fff',{map:t,roughness:.5})});[-.62,0,.62].forEach((x,i)=>{const p=mesh(once('halg',()=>new THREE.BoxGeometry(.56,.17,2)),m);p.position.set(x,.09,0);p.scale.z=i===1?1.15:.92;g.add(p)});return[.18,g]},
  falafel:()=>[.42,mesh(...once('falp',()=>[lathe([[0,0],[1,0],[1.26,.1],[1.32,.22],[1.24,.36],[1,.43],[0,.42]],120,36,v=>{const n=fbm(v.x*9,v.y*9,v.z*9)-.5;v.x*=1+n*.12;v.z*=1+n*.12;v.y+=n*.12},v=>ramp(C('#b3742f'),C('#59300f'),ss(.32,.68,fbm(v.x*11,v.y*9,v.z*11))).lerp(C('#6f8d2c'),noise(v.x*13,v.y*9,v.z*13)>.8?.6:0)),VM({roughness:.85})]))],
  egg:()=>{const g=new THREE.Group(),w=mesh(...once('eggw',()=>[lathe([[0,0],[1.2,-.01],[1.36,0],[1.25,.05],[.9,.07],[0,.07]],80,26,v=>{const r=Math.hypot(v.x,v.z),a=Math.atan2(v.z,v.x),k=1+(Math.sin(a*3)*.06+Math.sin(a*7+1)*.04)*ss(.4,1.2,r);v.x*=k;v.z*=k;v.y-=ss(1.15,1.4,r)*.14},v=>ramp(C('#fffdf6'),C('#d99a48'),ss(1.27,1.42,Math.hypot(v.x,v.z)))),VM({roughness:.3})])),y=mesh(once('eggy',()=>new THREE.SphereGeometry(.46,30,18).scale(1,.5,1)),once('eggym',()=>M('#ffa400',{roughness:.18})));y.position.set(.15,.1,.35);g.add(w,y);return[.12,g]},
  rings:()=>{const g=new THREE.Group();[[-.5,.1,.3],[.55,.1,.25],[.02,.26,-.35]].forEach(([x,y,z],i)=>{const p=mesh(...once('ring',()=>[shape(new THREE.TorusGeometry(.5,.14,14,60).rotateX(PI/2),v=>{const n=fbm(v.x*7,v.y*7,v.z*7)-.5;v.multiplyScalar(1+n*.14);v.y+=n*.12},v=>ramp(C('#f0a539'),C('#a3530f'),ss(.32,.7,fbm(v.x*8,v.y*8,v.z*8+4)))),VM({roughness:.75})]));p.position.set(x,y+.02,z);p.rotation.set(i===2?.1:0,i,0);g.add(p)});return[.36,g]},
  jalapeno:()=>{const g=new THREE.Group();for(let i=0;i<8;i++){const p=mesh(...once('jal',()=>slice(.2,.08,'#2f7a1c',x=>{disc(x,128,'#2f7a1c');disc(x,106,'#cfe08c');x.fillStyle='#8db54a';for(let k=0;k<3;k++){x.save();x.rotate(k*TAU/3);x.beginPath();x.ellipse(0,52,32,30,0,0,TAU);x.fill();x.fillStyle='#fff6cf';x.beginPath();x.arc(-9,56,8,0,TAU);x.arc(12,46,8,0,TAU);x.fill();x.fillStyle='#8db54a';x.restore()}}))),a=i*TAU/7;p.scale.setScalar(1.3);p.position.set(i<7?Math.cos(a)*.88:0,.05+(i%2)*.03,i<7?Math.sin(a)*.88:0);p.rotation.set(rr(-.1,.1),i,0);g.add(p)}return[.11,g]},
  mushroom:()=>{const g=new THREE.Group();for(let i=0;i<11;i++){const p=piece('mushroom'),a=i*2.4,q=Math.sqrt((i+.5)/11)*1.02;p.scale.setScalar(1.2);p.position.set(Math.cos(a)*q,.04+(i%3)*.04,Math.sin(a)*q);p.rotation.set(rr(-.12,.12),rnd()*6,0);g.add(p)}return[.16,g]},
  lettuce:()=>[.13,mesh(...once('lettuce',()=>{const g=new THREE.PlaneGeometry(1,1,12,180),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,a=(p.getY(i)+.5)*TAU,k=u*u;let r=u*(1.36+.1*Math.sin(a*5+1));const w=Math.sin(a*17)*.09+Math.sin(a*29+2)*.055;p.setXYZ(i,Math.cos(a)*r,.05+w*k-k*k*.07,Math.sin(a)*r);ramp(C('#dcef9a'),C('#4aa521'),k+w).toArray(c,i*3)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return[g,VM({side:THREE.DoubleSide,roughness:.45})]}))],
  tomato:()=>{const g=new THREE.Group();[0,1,2,3].forEach(i=>{const p=piece('tomato');p.scale.set(1.9,1.4,1.9);p.position.set(Math.cos(i*PI/2+.5)*.66,.05+(i%2)*.03,Math.sin(i*PI/2+.5)*.66);p.rotation.y=i;g.add(p)});return[.13,g]},
  onion:()=>{const g=new THREE.Group();for(let i=0;i<7;i++){const p=piece('onion'),a=i*TAU/7;p.scale.setScalar(rr(1.3,1.8));p.position.set(Math.cos(a)*.72,.05+(i%3)*.03,Math.sin(a)*.72);p.rotation.set(rr(-.1,.1),0,rr(-.1,.1));g.add(p)}return[.14,g]},
  pickle:()=>{const g=new THREE.Group();for(let i=0;i<7;i++){const p=piece('pickle'),a=i*TAU/6;p.scale.setScalar(1.35);p.position.set(i<6?Math.cos(a)*.86:0,.05+(i%2)*.03,i<6?Math.sin(a)*.86:0);p.rotation.y=i;g.add(p)}return[.12,g]},
};
function burger(kind){
  const g=new THREE.Group(),food=new THREE.Group();g.add(food);
  const base={classic:['bot','lettuce','patty','cheese','tomato','top'],double:['bot','patty','cheese','patty','cheese','onion','top'],crispy:['bot','lettuce','crispy','pickle','cheese','top'],build:['bot','top']}[kind];const air=kind==='build'?1.15:0;let shut=false;
  let L=[];const make=(k,id)=>{const[h,o]=LAY[k]();o.rotation.y=k==='cheese'?rr(-.3,.3):rnd()*6;food.add(o);return{h,o,id,y:0,v:0,to:0}};
  const lay=(lift=0)=>{let y=0;L.forEach((l,i)=>{l.to=y+(i===L.length-1?lift+(shut?0:air):0);y+=l.h})};
  L=base.map(k=>make(k));lay();L.forEach(l=>{l.y=l.to;l.o.position.y=l.y});
  return{g,food,
    height:()=>L.reduce((s,l)=>s+l.h,0)+(shut?0:air),
    seal(){shut=true;lay();return tw(air?.55:.05,()=>{})},unseal(){shut=false;lay()},
    add(id,c){const l=make(c.ing,id),tp=L[L.length-1];l.y=Math.max(5,tp.y+3);L.splice(L.length-1,0,l);lay(1.5);setTimeout(()=>lay(),calm?0:520)},
    remove(id){const i=L.map(l=>l.id).lastIndexOf(id);if(i<0)return;const[l]=L.splice(i,1);lay(.5);setTimeout(()=>lay(),260);const y=l.o.position.y;tw(.5,t=>{l.o.position.set(t*5,y+Math.sin(t*PI)*.8,0);l.o.rotation.z=-t*2;l.o.scale.setScalar(Math.max(.001,1-t))},'in').then(()=>food.remove(l.o))},
    update(dt){for(const l of L){const d=l.to-l.y;l.v+=(d*170-l.v*17)*dt;l.y+=l.v*dt;l.o.position.y=l.y}}};
}

/* shawarma: a flat sheet that really rolls */
function wrap(kind){
  const g=new THREE.Group(),food=new THREE.Group();g.add(food);
  const tex=once('saj',()=>pixels(360,(u,v)=>{const n=fbm(u*8,v*8),b=ss(.56,.7,fbm(u*17+5,v*17));return m3(m3([255,232,184],[242,198,128],n),[150,82,30],b*.75)}));
  const geo=new THREE.PlaneGeometry(1,1,26,72),P=geo.attributes.position,U=geo.attributes.uv,S=[];
  for(let i=0;i<P.count;i++){const r=P.getX(i)+.5,a=(P.getY(i)+.5)*TAU,q=Math.pow(Math.pow(Math.abs(Math.cos(a)),2.6)+Math.pow(Math.abs(Math.sin(a)),2.6),-1/2.6);S.push([Math.cos(a)*q*r*2.1,Math.sin(a)*q*r*2]);U.setXY(i,Math.cos(a)*r*.5+.5,Math.sin(a)*r*.5+.5)}
  const bread=mesh(geo,new THREE.MeshStandardMaterial({map:tex,roughness:.75,side:THREE.DoubleSide}));food.add(bread);
  let roll=0;
  const curl=t=>{roll=t;S.forEach(([s,z],i)=>{const r=s<0?.7:.6,k=Math.max(.001,t)/r,a=s*k,n=(noise(s*2,z*2)-.5)*.07;P.setXYZ(i,Math.sin(a)/k,(1-Math.cos(Math.abs(a)))/k+.03+n*(1-t*.6),z)});P.needsUpdate=true;geo.computeVertexNormals()};
  curl(.3);
  const heap=(k,n,w,y0,y1,s=1,L=1.65)=>food.add(inst(k,Array.from({length:n},(_,i)=>q=>{const x=rr(-w,w);q.position.set(x,rr(y0,y1)-Math.abs(x)*.25,mix(-L,L,(i+.5)/n)+rr(-.1,.1));q.rotation.set(rr(-.4,.4),rnd()*TAU,rr(-.4,.4));q.scale.setScalar(s*rr(.85,1.2))})));
  heap('shred',26,.55,.16,.4);
  if(kind==='falafel'){heap('falafel',9,.2,.5,.58,1.05);heap('tomato',7,.45,.4,.62,.75)}else{heap(kind,46,.5,.3,.72,1);heap(kind,18,.25,.6,.82,1)}
  heap('garlic',5,.25,.74,.84,.7);heap('turnip',kind==='falafel'?7:3,.4,.72,.84,.8);
  const d=dropper(food,c=>Array.from({length:c.n},(_,i)=>({x:rr(-.38,.38),z:mix(-1.6,1.6,(i+.5)/c.n),y:rr(.82,1.02),ry:rnd()*TAU,rx:rr(-.35,.35),rz:rr(-.3,.3),s:c.s})));
  food.rotation.y=.95;
  return{g,food,...d,seal:()=>{const a=roll;return tw(.8,t=>curl(mix(a,1,t)),'io')},unseal:()=>curl(.3)};
}

/* drinks */
const JUICE={lemonmint:['#cfdc4a','lemon'],orange:['#ff930f','orange'],berry:['#e6213f','strawberry']};
function drink(kind){
  const g=new THREE.Group(),food=new THREE.Group();g.add(food);const base=C(JUICE[kind][0]),fr=JUICE[kind][1];
  const lm=new THREE.MeshStandardMaterial({color:base.clone(),roughness:.45,envMapIntensity:.4,transparent:true,opacity:.95,emissive:base.clone(),emissiveIntensity:.42});
  const lat=(pts,n)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),n);
  const liq=mesh(lat([[.0001,.14],[.7,.14],[.74,.2],[.93,2.3],[.9,2.34],[.0001,2.34]],56),lm);food.add(liq);
  const gl=new THREE.Mesh(once('glass',()=>lat([[.0001,0],[.74,0],[.8,.06],[1.03,2.8],[1.05,2.84],[1.01,2.85],[.97,2.78],[.77,.16],[.0001,.13]],64)),once('glassm',()=>new THREE.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.24,roughness:.04,depthWrite:false,side:THREE.DoubleSide,clearcoat:1})));gl.renderOrder=3;gl.castShadow=true;food.add(gl);
  const at=(k,a,y,s=1)=>{const p=piece(k),R=.72+y*.098;p.scale.setScalar(s);p.position.set(Math.sin(a)*R,y,Math.cos(a)*R);if(k==='strawberry')p.position.multiply(new V(.86,1,.86));else{p.rotation.order='YXZ';p.rotation.set(PI/2,a,0)}food.add(p);return p};
  [[.35,.75],[-.6,1.4],[.95,1.8],[2.6,1],[-2.2,1.8],[3.9,.6]].forEach(([a,y])=>at(fr,a,y));
  const ice=(i)=>{const p=piece('ice');p.position.set(Math.cos(i*2.1)*.45,2.38+(i%2)*.09,Math.sin(i*2.1)*.45);p.rotation.set(i,i*2,.4);food.add(p)};for(let i=0;i<4;i++)ice(i);
  const rim=piece(fr==='strawberry'?'strawberry':fr);rim.position.set(.98,2.92,.12);rim.rotation.set(fr==='strawberry'?0:PI/2,0,.2);rim.scale.setScalar(1.35);food.add(rim);
  if(kind==='lemonmint')for(let i=0;i<6;i++){const p=piece('mint');p.position.set(-.25+Math.cos(i)*.25,2.62+i*.05,.1+Math.sin(i)*.25);p.rotation.set(-.6,i*1.1,0);p.scale.setScalar(.95);food.add(p)}
  const st=mesh(once('straw',()=>new THREE.CylinderGeometry(.075,.075,3.6,16,1)),once('strawm',()=>{const t=canvas(64,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#e8401f';for(let i=-2;i<9;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32+32);x.lineTo(w,i*32+48);x.lineTo(0,i*32+16);x.fill()}});return M('#fff',{map:t,roughness:.3})}));st.position.set(-.38,2.35,-.2);st.rotation.z=.2;food.add(st);
  const dg=once('dropg',()=>new THREE.SphereGeometry(.03,7,6)),dm=once('dropm',()=>M('#fff',{transparent:true,opacity:.6,roughness:.05})),dr=new THREE.InstancedMesh(dg,dm,60),o=new THREE.Object3D();for(let i=0;i<60;i++){const y=rr(.2,2.2),a=rnd()*TAU,R=.79+y*.083;o.position.set(Math.sin(a)*R,y,Math.cos(a)*R);o.scale.setScalar(rr(.4,1.1));o.updateMatrix();dr.setMatrixAt(i,o.matrix)}food.add(dr);
  const d=dropper(food,c=>Array.from({length:c.n},(_,i)=>i%2&&c.wall?{x:Math.sin(i*1.3-.6)*.86,z:Math.cos(i*1.3-.6)*.86,y:rr(.7,1.9),rx:PI/2,s:c.s}:{x:Math.cos(i*2.2)*.48,z:Math.sin(i*2.2)*.48+.1,y:2.5+rnd()*.2,rx:rr(-.5,.5),ry:rnd()*6,rz:rr(-.5,.5),s:c.s}));
  const tint={};const col=()=>{const to=base.clone();Object.values(tint).forEach(c=>to.lerp(C(c),.38));const a=lm.color.clone();tw(.9,t=>{lm.color.copy(a).lerp(to,t);lm.emissive.copy(lm.color)},'io',.3)};
  return{g,food,add(id,c){d.add(id,c);if(c.tint){tint[id]=c.tint;col()}tw(.5,t=>{const s=Math.sin(t*PI)*.05;food.scale.set(1+s,1-s,1+s)},'out',.35)},remove(id){d.remove(id);delete tint[id];col()}};
}

/* charcoal chicken on a plate */
const skin=(g,k)=>[shape(g,v=>{const n=fbm(v.x*3+k,v.y*3,v.z*3)-.5;v.multiplyScalar(1+n*.16)},v=>{const n=fbm(v.x*3.4+k,v.y*3.4,v.z*3.4);ramp(C('#dc7f22'),C('#7a2a08'),ss(.3,.72,n)*.9);return tmp.lerp(C('#1f0a04'),ss(.6,.74,fbm(v.x*5.5+k,v.y*5,v.z*5.5+3))*.75)}),VM({roughness:.34})];
const bit=(k,x,y,z,sx,sy,sz)=>once('sk'+k,()=>skin(new THREE.SphereGeometry(1,44,32).scale(sx,sy,sz).translate(x,y,z),k));
function leg(){const g=new THREE.Group();g.add(mesh(...once('leg',()=>skin(lathe([[0,-1.02],[.09,-1],[.13,-.85],[.17,-.55],[.34,-.1],[.42,.3],[.3,.62],[0,.7]],40,40).rotateX(-PI/2),4))));
  const bm=once('bone',()=>M('#f6e6c8',{roughness:.5})),b=mesh(once('boneg',()=>new THREE.CylinderGeometry(.075,.075,.4,12).rotateX(PI/2)),bm);b.position.z=1.08;g.add(b);[-.06,.06].forEach(x=>{const q=mesh(once('knob',()=>new THREE.SphereGeometry(.095,14,10)),bm);q.position.set(x,0,1.27);g.add(q)});return g}
const wing=s=>{const g=new THREE.Group(),a=mesh(...bit(5,0,0,0,.2,.2,.46)),b=mesh(...bit(6,0,0,0,.15,.15,.42));b.position.set(.16*s,.02,.52);b.rotation.y=-.75*s;g.add(a,b);return g};
function bird(kind){
  const g=new THREE.Group(),lg=(x,z,ry,y=.4)=>{const l=leg();l.position.set(x,y,z);l.rotation.y=ry;g.add(l)};
  if(kind==='quarter'){g.add(mesh(...bit(7,-.12,.36,-.5,.62,.36,.62)));lg(.12,.25,.35);g.scale.setScalar(1.25)}
  else{const h=kind==='half';
    if(h){g.add(mesh(...bit(8,-.1,.45,-.45,.6,.46,1)));g.add(mesh(...bit(9,.22,.4,.3,.42,.38,.5)));lg(.24,.6,-.12);const w=wing(1);w.position.set(.52,.42,-.75);w.rotation.y=.2;g.add(w);g.scale.setScalar(1.12)}
    else{g.add(mesh(...bit(10,0,.5,0,.86,.52,1.12)),mesh(...bit(11,.36,.74,-.32,.46,.34,.74)),mesh(...bit(12,-.36,.74,-.32,.46,.34,.74)));lg(.62,.55,-.42,.46);lg(-.62,.55,.42,.46);[1,-1].forEach(s=>{const w=wing(s);w.position.set(.92*s,.5,-.6);w.rotation.y=.25*s;g.add(w)})}}
  return g;
}
const bowl=(r,h,c='#d2ccc6')=>{const m=mesh(once('bowl',()=>new THREE.LatheGeometry([[.0001,0],[.6,0],[.95,.85],[1,1],[.93,1],[.86,.8],[.0001,.55]].map(p=>new THREE.Vector2(...p)),44)),once('bw'+c,()=>M(c,{roughness:.25,side:THREE.DoubleSide})));m.scale.set(r,h,r);return m};
const cup=(c,rough=.25)=>()=>{const g=new THREE.Group();g.add(bowl(.42,.34));const t=mesh(once('dip',()=>shape(new THREE.CylinderGeometry(.385,.36,.1,40,1),null)),M(c,{roughness:rough}));t.position.y=.25;g.add(t);const sw=mesh(once('swirl',()=>new THREE.TorusGeometry(.18,.045,10,36,5).rotateX(PI/2)),t.material);sw.position.y=.3;g.add(sw);return g};
const can=(c,word)=>()=>{const g=new THREE.Group(),t=canvas(512,256,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.font='104px Lalezar, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(word,128,122);x.fillText(word,384,122);x.fillRect(0,206,w,12)}),al=M('#e2e4e8',{metalness:.85,roughness:.28});
  const b=mesh(once('canb',()=>new THREE.CylinderGeometry(.36,.36,1.12,40,1,true)),M('#fff',{map:t,roughness:.28}));b.position.y=.68;b.rotation.y=PI/2+.25;const e=once('cane',()=>new THREE.CylinderGeometry(.29,.36,.12,40)),a=mesh(e,al),d=mesh(e,al);a.position.y=1.3;d.position.y=.06;d.rotation.x=PI;const tab=mesh(once('tab',()=>new THREE.TorusGeometry(.09,.025,8,20).rotateX(PI/2).scale(1,1,1.4)),al);tab.position.set(0,1.38,.05);g.add(b,a,d,tab);return g};
const pile=(k,n,R,y,s,h=.25)=>inst(k,spiral(n,R).map(([x,z],i)=>q=>{q.position.set(x,y+h*(1-Math.hypot(x,z)/R)+rr(0,.05),z);q.rotation.set(rr(-.4,.4),rnd()*TAU,rr(-.4,.4));q.scale.setScalar(s*rr(.85,1.15))}));
const SIDE={
  bread:()=>{const g=new THREE.Group();for(let i=0;i<3;i++){const p=mesh(once('sajp',()=>{const q=lathe([[0,0],[.7,0],[.86,.03],[.84,.07],[0,.07]],50,18,v=>{const n=noise(v.x*3,v.z*3)-.5;v.x*=1+n*.12;v.z*=1+n*.12;v.y+=n*.14}),P=q.attributes.position,U=q.attributes.uv;for(let j=0;j<P.count;j++)U.setXY(j,P.getX(j)*.5+.5,P.getZ(j)*.5+.5);return q}),once('sajm',()=>M('#fff',{map:sajTex(),roughness:.8})));p.position.set(i*.13-.1,.05+i*.1,i*.1-.1);p.rotation.y=i*2;g.add(p)}return g},
  fries:()=>{const g=new THREE.Group();g.add(pile('fries',22,.42,.12,.8,.45));return g},
  salad:()=>{const g=new THREE.Group();g.add(bowl(.72,.5),pile('shred',16,.45,.36,.75,.15),pile('tomato',6,.4,.46,.55,.14),pile('corn',14,.45,.5,.8,.12),pile('onion',3,.3,.55,.7,.1));return g},
  rice:()=>{const g=new THREE.Group();g.add(bowl(.72,.5));const m=mesh(once('riced',()=>lump(.6,34,.12,8,[1,.55,1],'#ffd98a','#f2b23c')),once('ricem',()=>VM({roughness:.7})));m.position.y=.34;const rg=once('grain',()=>new THREE.SphereGeometry(.035,7,5).scale(.7,.7,2)),rm=once('grm',()=>M('#ffe7ae')),im=new THREE.InstancedMesh(rg,rm,170),o=new THREE.Object3D();for(let i=0;i<170;i++){const a=i*2.4,q=Math.sqrt(i/170)*.6;o.position.set(Math.cos(a)*q,.36+.33*Math.sqrt(1-q*q*2.6),Math.sin(a)*q);o.rotation.set(rr(-.5,.5),rnd()*6,0);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;g.add(m,im);return g},
  garlic:cup('#fffaf0'),hot:cup('#d3200c',.2),bbq:cup('#4a1a0b',.15),tahini:cup('#e6cf9f'),
  cola:can('#c3170f','كولا'),orange:can('#ff8a0c','برتقال'),lemon:can('#3f9d2a','ليمون'),
};
const PLACE={bread:[-1,-.85],fries:[-1.25,.45],salad:[-.3,1.25],rice:[1.15,1.2],garlic:[-2.35,-1.35],hot:[-2.72,-.3],bbq:[-2.62,.8],tahini:[-2.05,1.75],cola:[2.45,-1.3],orange:[2.85,-.35],lemon:[2.7,.7]};
const sajTex=()=>once('saj2',()=>pixels(200,(u,v)=>m3(m3([255,232,184],[242,198,128],fbm(u*8,v*8)),[150,82,30],ss(.54,.68,fbm(u*13+5,v*13))*.8)));
function grill(kind){
  const g=new THREE.Group(),food=new THREE.Group(),b=bird(kind),on={},pl=new THREE.Group();g.add(food);
  pl.add(mesh(once('plate',()=>new THREE.LatheGeometry([[.0001,0],[1.5,0],[1.7,.06],[2.2,.2],[2.26,.24],[2.18,.25],[1.66,.13],[1.5,.09],[.0001,.09]].map(p=>new THREE.Vector2(...p)),90)),once('platem',()=>M('#cdc8c4',{roughness:.3,side:THREE.DoubleSide}))));
  const gr=new THREE.Group();gr.add(inst('shred',spiral(12,1.15).map(([x,z])=>q=>{q.position.set(x,.14,z);q.rotation.y=rnd()*TAU;q.scale.setScalar(1.1)})));food.add(pl,gr,b);b.position.y=.08;b.rotation.y=.35;const s0=b.scale.x;
  let k=0;const shift=()=>{const to=['bread','fries','salad','rice'].some(x=>on[x])?1:0,a=k;tw(.5,t=>{k=mix(a,to,t);b.position.x=gr.position.x=k*.68;b.position.z=gr.position.z=-k*.55;b.scale.setScalar(s0*(1-k*.2));gr.scale.setScalar(1-k*.35)},'io')};
  return{g,food,board:pl,wide:()=>Object.keys(on).some(x=>Math.hypot(...PLACE[x])>2),
    add(id){const p=SIDE[id](),[x,z]=PLACE[id],out=Math.hypot(x,z)>2;on[id]=p;p.position.set(x,9,z);food.add(p);shift();tw(.8,t=>{p.position.y=mix(5.5,out?0:.1,t);p.rotation.y=(1-t)*2.5},'bounce',.12)},
    remove(id){const p=on[id];if(!p)return;delete on[id];shift();const y=p.position.y;tw(.35,t=>{p.position.y=y+t*2.5;p.scale.setScalar(Math.max(.001,1-t))},'in').then(()=>food.remove(p))}};
}

/* box */
function box(w,h,d,name){
  const g=new THREE.Group(),kraft=M('#d49a58',{roughness:.85}),inner=M('#e9bd84',{roughness:.9});
  const tex=canvas(640,640,(x,W)=>{x.fillStyle='#d79c59';x.fillRect(0,0,W,W);x.lineWidth=5;x.lineJoin=x.lineCap='round';
    const art=[()=>{x.beginPath();x.moveTo(-24,-18);x.quadraticCurveTo(0,-32,24,-18);x.lineTo(0,30);x.closePath();x.stroke();disc(x,5,x.strokeStyle)},()=>{x.beginPath();x.moveTo(0,28);x.quadraticCurveTo(-26,0,0,-28);x.quadraticCurveTo(26,0,0,28);x.moveTo(0,28);x.lineTo(0,-10);x.stroke()},()=>{x.beginPath();x.arc(0,0,23,0,TAU);x.moveTo(9,0);x.arc(0,0,9,0,TAU);x.stroke()},()=>{x.beginPath();x.arc(0,-2,25,PI,0);x.closePath();x.moveTo(-26,8);x.lineTo(26,8);x.moveTo(-24,18);x.lineTo(24,18);x.stroke()},()=>{x.beginPath();x.moveTo(-17,-20);x.lineTo(-12,27);x.lineTo(12,27);x.lineTo(17,-20);x.closePath();x.moveTo(3,-20);x.lineTo(12,-36);x.stroke()}];
    for(let j=0;j<9;j++)for(let i=0;i<9;i++){x.save();x.translate(i*76+(j%2)*38,j*78+12);x.rotate(hash(i,j,3)*6);x.strokeStyle=['#6b3010','#c4310f','#6b3010'][(i+j)%3];art[(i*2+j*3)%5]();x.restore()}
    x.fillStyle='#e8401f';x.beginPath();x.arc(320,320,138,0,TAU);x.fill();x.fillStyle='#fff6e2';x.font='130px Lalezar, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(name,320,325)});
  const print=M('#fff',{map:tex,roughness:.8}),t=.06,B=(a,b,c,x,y,z,m)=>{const q=mesh(new THREE.BoxGeometry(a,b,c),m);q.position.set(x,y,z);return q};
  g.add(B(w,t,d,0,t/2,0,inner),B(w,h,t,0,h/2,d/2,print),B(w,h,t,0,h/2,-d/2,kraft),B(t,h,d,w/2,h/2,0,kraft),B(t,h,d,-w/2,h/2,0,kraft));
  const lid=new THREE.Group();lid.position.set(0,h,-d/2);lid.add(B(w+.06,t,d+.06,0,t/2,d/2,[kraft,kraft,print,inner,kraft,kraft]),B(w,Math.min(.5,h*.6),t,0,-Math.min(.5,h*.6)/2,d+.05,kraft));g.add(lid);
  return{g,lid};
}

const VIEW={pizza:{el:1.0,D:5.1,y:.1,box:[4.7,.75,4.7],fit:1,m:pizza},burger:{el:.2,D:3.7,y:1.05,box:[3.2,2.3,3.2],fit:.86,m:burger},wrap:{el:.86,D:4.7,y:.35,box:[4.4,1.4,2.2],fit:.92,m:wrap},drink:{el:.2,D:4.3,y:1.6,box:[2.6,3,2.6],fit:.8,m:drink},grill:{el:.92,D:5,y:.2,box:[4.9,1.25,4.6],fit:.96,m:grill}};

function start(cv,name){
  const R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});
  R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.LinearToneMapping;R.toneMappingExposure=.7;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,1,80);
  {const e=new THREE.Scene(),p=(c,k,x,y,z,s)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(...s),new THREE.MeshBasicMaterial({color:C(c).multiplyScalar(k)}));q.position.set(x,y,z);e.add(q)};
   e.add(new THREE.Mesh(new THREE.SphereGeometry(20,16,12),new THREE.MeshBasicMaterial({color:C('#b8a898'),side:THREE.BackSide})));p('#fff',7,-5,9,4,[6,.3,6]);p('#ffe2c0',4,10,4,3,[.3,7,5]);p('#fff',2.5,-10,4,2,[.3,6,3]);sc.environment=new THREE.PMREMGenerator(R).fromScene(e,.03).texture}
  const sun=new THREE.DirectionalLight('#fff1dc',2.3);sun.position.set(-4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:24});sun.shadow.radius=5;sun.shadow.normalBias=.03;sc.add(sun);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(60,60).rotateX(-PI/2),new THREE.ShadowMaterial({opacity:.24}));floor.receiveShadow=true;sc.add(floor);
  const world=new THREE.Group();sc.add(world);
  const cache={},S={cat:'pizza',list:[],pos:0,to:0,make:false,spin:0,spinV:0,busy:false,size:1,sz:1,W:1,H:1,slot:null,drag:false,ppu:80};
  const v={el:1,D:5.1,y:.1,cx:0,cy:0,s:300,w:300,on:false};
  const dish=(cat,kind)=>cache[cat+kind]||(seed=kind.length*97+cat.length*13,cache[cat+kind]=Object.assign(VIEW[cat].m(kind),{cat,kind,k:0}));
  function size(){const b=cv.parentElement.getBoundingClientRect(),w=Math.round(b.width),h=Math.round(b.height);if(w!==S.W||h!==S.H){S.W=w;S.H=h;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w,h,false)}}
  function aim(c,o,W,H){const d=17;c.position.set(0,o.y+Math.sin(o.el)*d,Math.cos(o.el)*d);c.lookAt(0,o.y,0);c.aspect=W/H;c.zoom=o.ppu*2*d*Math.tan(c.fov*PI/360)/H;c.setViewOffset(W,H,W/2-o.cx,H/2-o.cy,W,H);c.updateProjectionMatrix()}
  let last=performance.now(),seen=true,tm=0;
  function frame(now){
    const dt=Math.min(.04,(now-last)/1000);last=now;if(!seen||document.hidden)return;tm+=dt;size();
    const b=cv.parentElement.getBoundingClientRect(),q=S.slot.getBoundingClientRect(),V0=VIEW[S.cat],k=v.on?1-Math.exp(-dt*8):1;v.on=true;
    const boxed=S.boxed,L={el:boxed?.72:V0.el,D:boxed?6.7:V0.D+(S.tall||0)+(S.wide||0),y:boxed?V0.box[1]*.45:V0.y+(S.tall||0)*.4,cx:q.left-b.left+q.width/2,cy:q.top-b.top+q.height/2,s:Math.min(q.width*(boxed?1.1:1),q.height),w:q.width};
    for(const n in L)v[n]=mix(v[n],L[n],k);
    S.ppu=v.s/v.D;aim(cam,{...v,ppu:S.ppu},S.W,S.H);
    step(dt);
    if(!S.drag)S.pos=mix(S.pos,S.to,1-Math.exp(-dt*9));S.sz=mix(S.sz,S.size,1-Math.exp(-dt*9));
    if(!S.drag){S.spin+=S.spinV*dt;S.spinV*=Math.exp(-dt*2.5)}
    const gap=clamp(v.w/2/S.ppu+.35,v.D*.72,v.D*1.05);S.gap=gap;
    S.list.forEach((d,i)=>{const o=i-S.pos,a=Math.abs(o);d.k=mix(d.k,S.make&&i!==S.to?0:1,1-Math.exp(-dt*9));const s=mix(1,.62,clamp(a))*d.k*(i===S.to?S.sz:1);d.g.visible=a<1.6&&s>.02;d.g.position.x=-o*gap*(S.make?1.4:1);d.g.scale.setScalar(Math.max(s,.001));d.g.rotation.y=-o*1.5+(i===S.to?S.spin:0)+(calm?0:Math.sin(tm*.6+i)*.07);d.update&&d.g.visible&&d.update(dt)});
    R.render(sc,cam);
  }
  R.setAnimationLoop(frame);
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;last=performance.now()}).observe(cv);

  /* picture of any object, taken on the same renderer */
  function shot(o,view,px=300){
    size();const p=Math.min(px,S.W,S.H),vis=world.visible,par=o.parent,keep=[o.position.clone(),o.scale.clone(),o.rotation.clone(),o.visible];
    world.visible=false;sc.add(o);o.position.set(0,0,0);o.scale.setScalar(1);o.rotation.set(0,view.rot||0,0);o.visible=true;
    const c=new THREE.PerspectiveCamera(24,1,1,80);aim(c,{el:view.el,y:view.y,cx:p/2,cy:p/2,ppu:p*.96/view.D},p,p);
    R.setViewport(0,0,p,p);R.setScissor(0,0,p,p);R.setScissorTest(true);R.render(sc,c);
    const n=Math.round(p*R.getPixelRatio()),out=document.createElement('canvas');out.width=out.height=Math.min(n,480);out.getContext('2d').drawImage(cv,0,cv.height-n,n,n,0,0,out.width,out.width);
    R.setScissorTest(false);R.setViewport(0,0,S.W,S.H);sc.remove(o);if(par)par.add(o);o.position.copy(keep[0]);o.scale.copy(keep[1]);o.rotation.copy(keep[2]);o.visible=keep[3];world.visible=vis;R.render(sc,cam);
    return out.toDataURL('image/webp',.9);
  }
  const boxes={},fit=()=>{const d=S.list[S.to]||S.list[0];S.tall=d.height?Math.max(0,d.height()-2.1)*.95:0;S.wide=d.wide&&d.wide()?1.75:0};
  return{S,calm,
    slot(el){S.slot=el},
    show(cat,kinds,i=0){
      const old=S.list;old.forEach(d=>world.remove(d.g));S.cat=cat;S.wide=0;S.list=kinds.map(k=>dish(cat,k));fit();S.list.forEach(d=>{d.k=0;world.add(d.g)});S.pos=S.to=i;S.spin=calm?0:-2.2;tw(.9,t=>{S.spin=-2.2*(1-t)},'out')},
    go(i){S.to=clamp(i,0,S.list.length-1);S.spin=0;S.spinV=0;fit()},
    drag(dx){if(S.make){S.spin+=dx*.011;S.spinV=dx*.5}else S.pos=clamp(S.pos+dx/(S.gap*S.ppu),-.35,S.list.length-.65)},
    make(on){S.make=on;S.size=1;if(!on){S.spin=S.spin%TAU;const a=S.spin;tw(.5,t=>{S.spin=a*(1-t)},'out')}},
    size(k){S.size=k},
    add(id,c){const d=S.list[S.to];d.add(id,c);fit()},
    remove(id){const d=S.list[S.to];d.remove(id);fit()},
    async pack(){
      const d=S.list[S.to],V0=VIEW[S.cat],f=d.food,b=boxes[S.cat]||(boxes[S.cat]=box(...V0.box,name)),y0=f.position.y,r0=f.rotation.y;S.size=1;S.spinV=0;
      const a=S.spin;tw(.4,t=>{S.spin=a*(1-t)});if(d.seal)await d.seal();const F=d.height?Math.min(V0.fit,2.05/d.height()):d.wide&&d.wide()?.74:V0.fit;
      S.boxed=true;const h=V0.box[1];sc.add(b.g);b.g.position.set(0,0,0);b.g.rotation.set(0,-.42,0);b.lid.rotation.x=-1.95;
      if(d.board)tw(.35,t=>{d.board.scale.setScalar(Math.max(.001,1-t))},'in');
      tw(.5,t=>b.g.scale.setScalar(Math.max(.001,t)),'back',.15);
      await tw(.5,t=>{f.position.y=mix(y0,h+1.6,t);f.scale.setScalar(mix(1,F,t));f.rotation.y=mix(r0,S.cat==='wrap'?PI/2-.42:r0-.42,t)});
      await tw(.42,t=>{f.position.y=mix(h+1.6,.1,t)},'in',.08);
      tw(.3,t=>{const s=Math.sin(t*PI)*.07;b.g.scale.set(1+s,1-s,1+s)});
      await tw(.55,t=>{b.lid.rotation.x=mix(-1.95,0,t)},'bounce',.05);d.g.remove(f);
      for(let i=0;i<26;i++){const m=mesh(once('conf',()=>new THREE.PlaneGeometry(.2,.13)),once('cm'+i%4,()=>M(['#ffb400','#fff','#f26a9b','#2b9d5c'][i%4],{side:THREE.DoubleSide}))),q=Math.random()*TAU,z=1.5+Math.random()*3;m.castShadow=false;sc.add(m);tw(1.5,t=>{m.position.set(Math.cos(q)*z*t*1.3,h+Math.sin(t*PI*.8)*4*z/3-t*t*3,Math.sin(q)*z*t);m.rotation.set(t*9+i,t*7,i);m.scale.setScalar(Math.max(.001,1-t*t))}).then(()=>sc.remove(m))}
      tw(.6,t=>{b.g.position.y=Math.abs(Math.sin(t*PI))*.7;b.g.rotation.z=Math.sin(t*TAU)*.07},'out');
      return async()=>{
        await tw(.55,t=>{b.g.position.set(-t*4,t*t*9,-t*2);b.g.rotation.y=-.42-t*3;b.g.scale.setScalar(Math.max(.001,1-t*.9))},'in');sc.remove(b.g);
        f.position.y=y0;f.rotation.y=r0;f.scale.setScalar(1);if(d.board)d.board.scale.setScalar(1);d.unseal&&d.unseal();d.g.add(f);d.k=0;S.boxed=false;fit()}
    },
    photo(cat,kind){const V0=VIEW[cat],d=dish(cat,kind);return shot(d.g,{...V0,D:V0.D*({pizza:1.12,drink:1.14}[cat]||1.02),el:cat==='pizza'?1.05:V0.el+.08,rot:0})},
    chip(c,cat){const g=new THREE.Group();
      if(cat==='grill'){g.add(SIDE[c.id]());const h=['cola','orange','lemon'].includes(c.id);return shot(g,{el:h?.35:.85,y:h?.7:.2,D:h?1.75:c.id==='bread'||c.id==='fries'?1.9:['salad','rice'].includes(c.id)?1.75:1.05},150)}
      if(cat==='burger'){const[,o]=LAY[c.ing]();g.add(o);return shot(g,{el:.75,y:.05,D:3},150)}
      const small={corn:1,olive:1,chili:1}[c.ing],n=small?6:c.ing==='mint'?4:c.ing==='shred'||c.ing==='turnip'||c.ing==='fries'?5:1;for(let i=0;i<n;i++){const p=piece(c.ing);if(n>1){const a=i*TAU/n,r=small?.2:.13;p.position.set(Math.cos(a)*r,i*.02,Math.sin(a)*r);p.rotation.y=-a+(small?0:.3*i)}g.add(p)}
      return shot(g,{el:c.ing==='strawberry'?.25:.95,y:.05,D:c.ing==='fries'?1.3:small?.85:n>1?1.1:.95},150)},
  };
}
window.Food={start};
}
