// Keeps the app opening offline. Only the app's own files are cached; data calls go straight to Supabase.
const CACHE='studio-v8';
const SHELL=['./','index.html','app.js','studio.css','supabase.js','manifest.webmanifest','fonts/schibsted-latin.woff2','fonts/schibsted-latin-ext.woff2','icons/studio-64.png','icons/studio-180.png','icons/studio-192.png','icons/studio-512.png'];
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
