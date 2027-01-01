// Keeps the app opening offline. Only the app's own files are cached; data calls go straight to Supabase.
const CACHE='studio-v17';
const SHELL=['./','index.html','app.js?v=17','studio.css?v=17','supabase.js','manifest.webmanifest','fonts/schibsted-latin.woff2','fonts/schibsted-latin-ext.woff2','icons/studio-64.png','icons/studio-180.png','icons/studio-192.png','icons/studio-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('studio-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first, so updates show at once; the cache is only used offline.
self.addEventListener('fetch',e=>{
  const r=e.request;const u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(no,5000))])
    .then(res=>{if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'index.html':r,copy))}return res})
    .catch(()=>caches.match(r.mode==='navigate'?'index.html':r)));
});

// Alerts when someone tags you with @
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'Studio',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'Studio',{body:d.body||'',tag:d.tag||undefined,icon:'icons/studio-192.png',badge:'icons/studio-192.png',data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{
    for(const w of ws){if(w.url.startsWith(self.registration.scope)&&'focus' in w){w.postMessage({open:url});return w.focus()}}
    return clients.openWindow(url);
  }));
});
