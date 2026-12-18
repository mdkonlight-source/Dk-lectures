const C="dk-phase4-google-v1", F=["./","index.html","data.js","practice-data.js","practice.js","supabase.min.js","cloud-config.js","cloud-core.js","cloud.js","manifest.webmanifest","privacy.html"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("dk-")&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||new URL(e.request.url).origin!==self.location.origin||!e.request.url.startsWith(self.registration.scope))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const clone=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,clone)))}return r}).catch(async()=>await caches.match(e.request)||(e.request.mode==="navigate"?await caches.match("index.html"):Response.error())));
});
