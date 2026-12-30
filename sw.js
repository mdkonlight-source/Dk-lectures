const C="dk-courses-live-v22";
const F=["./","index.html","data.js","practice-data.js","practice.js","practice.js?v=35f4352","supabase.min.js","cloud-config.js","cloud-core.js","cloud.js","cloud.js?v=84a1f6b","cloud.js?v=8f3f090","cloud.js?v=c8073c8","cloud.js?v=b671aff","cloud.js?v=f8b9520","cloud.js?v=d84bdf3","cloud.js?v=14732eb","manifest.webmanifest","privacy.html"];
const scope=self.registration.scope;
const key=new Set(F.map(path=>new URL(path,scope).href));
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("dk-")&&k!==C).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=="GET"||u.origin!==self.location.origin||!key.has(u.href))return;
 e.respondWith(fetch(e.request).then(r=>{
  // Cache only the known shell, never credential responses or redirected pages.
  if(r.ok&&!r.redirected&&r.type!=="opaque"){const copy=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,copy)))}
  return r
 }).catch(async()=>await caches.match(e.request)||(e.request.mode==="navigate"&&u.pathname===new URL(scope).pathname?await caches.match("index.html"):null)||Response.error()));
});
