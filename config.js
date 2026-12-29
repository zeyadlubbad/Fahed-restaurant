/* ===== كل إعدادات المطعم هون ===== */
const SHOP={
  name:'لقمة',
  whatsapp:'',        // مثال: '972591234567' (أرقام بس)
  currency:'₪',
  tables:12,          // عدد الطاولات
  delivery:5,         // أجرة التوصيل
  late:15,            // بعد كم دقيقة الطلب بيصير متأخر
  pay:[
    {id:'cash',name:'كاش'},
    // طريقة التحويل ما بتظهر للزبون إلا لما تحط رقمها
    {id:'jawwal',name:'جوال باي',transfer:true,to:''},
    {id:'palpay',name:'بال باي',transfer:true,to:''},
    {id:'bank',name:'تحويل بنكي',transfer:true,to:''},
  ],
};
/* من Firebase: Project settings > Your apps > Web app */
const FIREBASE={
  apiKey:'',
  authDomain:'',
  projectId:'',
  storageBucket:'',
  messagingSenderId:'',
  appId:'',
};
