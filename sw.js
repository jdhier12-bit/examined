const V='examined-v2';
const ASSETS=['./','index.html','style.css','questions.js','lessons.js','examine.js','ai.js','app.js','manifest.webmanifest',
 'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png',
 'fonts/cormorant-garamond-latin-500-normal.woff2','fonts/cormorant-garamond-latin-600-normal.woff2','fonts/cormorant-garamond-latin-500-italic.woff2','fonts/cormorant-garamond-latin-600-italic.woff2',
 'fonts/inter-latin-400-normal.woff2','fonts/inter-latin-500-normal.woff2','fonts/inter-latin-600-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const url=new URL(e.request.url); if(url.origin!==location.origin) return;
  // Stale-while-revalidate: instant offline load, quietly picks up updates.
  e.respondWith(caches.open(V).then(async c=>{
    const key = e.request.mode==='navigate' ? 'index.html' : e.request;
    const hit = await c.match(key, {ignoreSearch: e.request.mode==='navigate'});
    const net = fetch(e.request).then(r=>{ if(r.ok) c.put(key, r.clone()); return r; }).catch(()=>hit);
    return hit || net;
  }));
});
