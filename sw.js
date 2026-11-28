/* Examined service worker. Network-first for the app shell so updates aren't stuck behind a stale cache.
   Cross-origin requests (model weights, wasm) are left alone for WebLLM to cache itself. */
const V='examined-v3';
const ASSETS=['./','index.html','style.css','questions.js','lessons.js','examine.js','ai.js','app.js','manifest.webmanifest',
 'icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/emblem.svg',
 'fonts/cormorant-garamond-latin-500-normal.woff2','fonts/cormorant-garamond-latin-600-normal.woff2','fonts/cormorant-garamond-latin-500-italic.woff2','fonts/cormorant-garamond-latin-600-italic.woff2',
 'fonts/inter-latin-400-normal.woff2','fonts/inter-latin-500-normal.woff2','fonts/inter-latin-600-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k!==V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data==='skipWaiting') self.skipWaiting();
});
self.addEventListener('fetch', e => {
  if (e.request.method!=='GET') return;
  const url=new URL(e.request.url);
  if (url.origin!==location.origin) return;
  // Never intercept the worker script itself — a cached sw.js can block updates forever.
  if (url.pathname.endsWith('/sw.js')) return;

  const isDoc = e.request.mode==='navigate' || e.request.destination==='document';
  const isCode = e.request.destination==='script' || e.request.destination==='style' || /\.(js|css|webmanifest)$/.test(url.pathname);
  const key = isDoc ? 'index.html' : new Request(url.origin + url.pathname);

  if (isDoc || isCode){
    e.respondWith((async () => {
      const c=await caches.open(V);
      try {
        const r=await fetch(e.request);
        if (r.ok) c.put(key, r.clone());
        return r;
      } catch(err){
        const hit=await c.match(key, {ignoreSearch:true}) || await c.match(e.request, {ignoreSearch:true});
        if (hit) return hit;
        throw err;
      }
    })());
    return;
  }

  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(key, {ignoreSearch:true}) || await c.match(e.request, {ignoreSearch:true});
    const net=fetch(e.request).then(r=>{ if(r.ok) c.put(key, r.clone()); return r; }).catch(()=>hit);
    return hit || net;
  }));
});
