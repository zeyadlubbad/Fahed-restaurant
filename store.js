/* الطلبات وحسابات الموظفين ع Firebase */
const Store=(()=>{
  const ready=!!(FIREBASE.apiKey&&FIREBASE.projectId);let db,auth;
  if(ready){firebase.initializeApp(FIREBASE);db=firebase.firestore();auth=firebase.auth();
    if(['localhost','127.0.0.1'].includes(location.hostname)&&window.EMULATE){db.useEmulator('127.0.0.1',8080);auth.useEmulator('http://127.0.0.1:9099',{disableWarnings:true})}}
  const limit=(p,ms=15000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
  const need=()=>{if(!ready)throw new Error('firebase-not-configured')};
  const dayKey=()=>{const d=new Date;return''+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')};
  return{
    ready,
    /* بيحفظ الطلب مع رقمه بعملية وحدة. لو انعادت بنفس الرمز ما بيتكرر الطلب */
    async put(id,o){need();const day=dayKey(),ref=db.doc('orders/'+id),cn=db.doc('counters/'+day);
      return limit(db.runTransaction(async t=>{const old=await t.get(ref);if(old.exists)return old.data().no;const c=await t.get(cn),no=(c.exists?c.data().n:0)+1;t.set(cn,{n:no});t.set(ref,{...o,no,day});return no}))},
    async patch(id,f){need();return limit(db.doc('orders/'+id).update(f))},
    all(cb,err){need();return db.collection('orders').where('at','>',Date.now()-864e5).onSnapshot({includeMetadataChanges:true},s=>cb(s.docs.map(x=>({...x.data(),id:x.id})),!s.metadata.fromCache),err)},
    one(id,cb){if(!ready||!id)return()=>{};return db.doc('orders/'+id).onSnapshot(s=>s.exists&&cb({...s.data(),id}),()=>{})},
    onUser(cb){return auth.onAuthStateChanged(cb)},
    login:(e,p)=>limit(auth.signInWithEmailAndPassword(e,p)),
    logout:()=>auth.signOut(),
    async changePass(old,now){const u=auth.currentUser;await limit(u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,old)));await limit(u.updatePassword(now))},
  };
})();
