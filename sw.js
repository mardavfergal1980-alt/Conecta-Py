/* Conecta Py service worker — conecta-py-fix-2026-12-31-mi-canal-estudio-fijo-v29
   Cache offline + Web Push: cuando un servidor de push (Cloud Function /
   Worker) envia un aviso, este handler despierta aunque la app este
   cerrada y muestra la notificacion con vibracion. Sin servidor que
   envie, una PWA cerrada no puede escuchar Firestore por si sola. */
const C='conecta-py-v29';const A=['./','index.html','manifest.webmanifest','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,(e.request.mode==='navigate'||/index\.html$/.test(new URL(e.request.url).pathname))?{cache:'no-cache'}:undefined).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data?e.data.json():{};}catch(_){try{d={body:e.data?e.data.text():''};}catch(__){}}
  const kind=d.kind||'message';
  const title=d.title||(kind==='call'?'📞 Llamada entrante en Conecta Py':'💬 Conecta Py');
  const opts={
    body:d.body||'Tenés un aviso nuevo en Conecta Py.',
    icon:'icon.svg',badge:'icon.svg',
    tag:d.tag||('conecta-py-'+kind),renotify:true,
    requireInteraction:kind==='call',silent:false,timestamp:Date.now(),
    vibrate:kind==='call'?[800,250,800,250,800,250,800]:[350,120,350,120,600],
    data:{url:d.url||'./',kind:kind},
    actions:[{action:'open',title:kind==='call'?'📞 Abrir y atender':'👀 Ver'}]
  };
  e.waitUntil(self.registration.showNotification(title,opts));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c)return c.focus();}
    if(clients.openWindow)return clients.openWindow(url);
  }));
});
self.addEventListener('pushsubscriptionchange',e=>{
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    list.forEach(c=>c.postMessage({type:'cp-push-resubscribe'}));
  }));
});
