// Firebase ayarları. Bu bilgiler gizli değildir; erişimi firestore.rules korur.
window.KOCLUK_AYAR={
  firebase:{
    apiKey:"AIzaSyD3f6awezfWIZKcRLPlnAk5m0JxVfPwXnc",
    authDomain:"kocluk-takip-2766f.firebaseapp.com",
    projectId:"kocluk-takip-2766f",
    storageBucket:"kocluk-takip-2766f.firebasestorage.app",
    messagingSenderId:"492920268408",
    appId:"1:492920268408:web:a363ef23bfe2286cb86f8d"
  },
  ogretmen:'burak', // öğretmenin kullanıcı adı
  alan:'hesap.kocluktakip.com.tr', // kullanıcı adlarının arka plandaki e-posta uzantısı (alan adı bize ait)
  eskiAlan:'kocluk-takip.app', // geçiş dönemi: eski uzantıyla da giriş denenir
  vapid:'BAT6qi1Q_CWVieMElaHJNx7n4mUYdlPGw1rdoioFnKarDGq6vnwuK8S1zV6cfmqV65fvw930Ufe3Hvbsp0HiLLk', // bildirimlerin açık anahtarı (gizli değildir)
  sunucu:'https://kocluk-api.tvboxhesap99.workers.dev' // şifre işlemleri ve yapay zekâ sohbeti (Cloudflare)
};
