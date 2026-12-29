# موقع المطعم

موقع طلبات تفاعلي: منيو 3D، سلة، دفع، متابعة الطلب، وشاشة مطبخ (`#kitchen`).

## التشغيل ع GitHub Pages
Settings > Pages > Deploy from a branch > `main` / `(root)`.

## ربط الطلبات بـ Firebase
1. أنشئ مشروع في console.firebase.google.com، وأضف تطبيق Web، وانسخ بياناته لملف `config.js` بقسم `FIREBASE`.
2. Authentication: فعّل Email/Password، وأضف مستخدم للمطبخ، وانسخ الـ User UID.
3. Firestore Database: أنشئ قاعدة البيانات بوضع Production.
4. بملف `firestore.rules` بدّل `PUT_STAFF_UID_HERE` بالـ UID، والصق الملف كامل في Firestore > Rules واضغط Publish.
5. Authentication > Settings > Authorized domains: أضف دومين الموقع (مثل `username.github.io`).

## التعديل
- `config.js`: الاسم، الواتساب، أرقام التحويل، عدد الطاولات، أجرة التوصيل.
- `app.js`: المنيو والأسعار. `index.html`: العنوان وساعات الدوام.
- رابط الطاولة: `الموقع/#table-5`
