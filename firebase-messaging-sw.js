/* Conecta Py — Firebase Cloud Messaging (segundo plano).
   Listo para FCM: se activa cuando exista la clave VAPID de la consola
   de Firebase (Configuracion del proyecto > Cloud Messaging > Certificados
   push web) y un servidor que envie (Cloud Function plan Blaze o Worker).
   La config web de Firebase es publica por diseno. */
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey:'AIzaSyATVMmQvYlnLlxn2tmgL45u8D1SNtgV08w',
  authDomain:'conecta-py-c6e8b.firebaseapp.com',
  projectId:'conecta-py-c6e8b',
  storageBucket:'conecta-py-c6e8b.firebasestorage.app',
  messagingSenderId:'73910245673',
  appId:'1:73910245673:web:d0a17124af8cb252abff38'
});
try{
  const messaging=firebase.messaging();
  messaging.onBackgroundMessage(function(payload){
    const n=(payload&&payload.notification)||{};
    const d=(payload&&payload.data)||{};
    const kind=d.kind||'message';
    self.registration.showNotification(n.title||d.title||'💬 Conecta Py',{
      body:n.body||d.body||'Tenés un aviso nuevo en Conecta Py.',
      icon:'icon.svg',badge:'icon.svg',
      tag:d.tag||('conecta-py-'+kind),renotify:true,
      requireInteraction:kind==='call',
      vibrate:kind==='call'?[700,250,700,250,700]:[200,100,200],
      data:{url:d.url||'./',kind:kind}
    });
  });
}catch(e){}
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if('focus' in list[i])return list[i].focus();}
    if(clients.openWindow)return clients.openWindow(url);
  }));
});
