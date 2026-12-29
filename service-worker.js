/* ZeroStressFamily PWA */
const CACHE = "zerostressfamily-v3-20261229";
const FILES = [
  "./","./index.html","./style.css","./data.js","./app.js","./family-admin.js",
  "./auth.js","./manifest.webmanifest","./assets/zerostressfamily-mark.svg"
];
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",event=>{
  const req=event.request;if(req.method!=="GET")return;
  const url=new URL(req.url);if(url.origin!==self.location.origin)return;
  event.respondWith(fetch(new Request(req,{cache:"no-store"})).then(res=>{
    if(res&&res.ok&&res.type==="basic"){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
    return res;
  }).catch(()=>caches.match(req).then(cached=>cached||(req.mode==="navigate"?caches.match("./index.html"):Response.error()))));
});
