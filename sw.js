const C="dk-courses-live-v43";
const F=["./","index.html","data.js","practice-data.js","chapter-tests.js?v=c5a3d9c0b8","chapter-tests-2.js?v=572b63d163","chapter-tests-3.js?v=3d9905ea3f","chapter-tests-4.js?v=91d1a760c9","chapter-tests-5.js?v=ba81fe0650","chapter-tests-6.js?v=711eb9748b","chapter-tests-7.js?v=0a62364c17","chapter-tests-8.js?v=b916fb37eb","chapter-tests-9.js?v=c5939a9921","chapter-tests-10.js?v=4d349e73b5","chapter-tests-11.js?v=8126ee2fa3","chapter-review.js?v=cdd9fd09a0","chapter-levels.js?v=c8e2a06ead","class12-quality-1.js?v=23295b17db","class12-quality-2.js?v=c85fe2ab9d","class12-quality-3.js?v=74a3fd27e9","class12-quality-4.js?v=8d1a1702e5","earlier-quality-1.js?v=b4db036a98","earlier-quality-2.js?v=a9f8592f52","earlier-quality-3.js?v=c2c3e72852","earlier-quality-4.js?v=3392b307dc","model-review-1.js?v=03ff703e8a","model-review-2.js?v=95bb7716f1","model-review-3.js?v=fabef9f0ee","model-review-4.js?v=43938ea787","model-review-5.js?v=aae4aeead8","model-review-6.js?v=9b4c2861ab","model-review-7.js?v=4ab73018b7","fusion-review-1.js?v=0f060c71d2","fusion-review-2.js?v=0b3942ea86","fusion-review-3.js?v=0e1db9494a","fusion-review-4.js?v=56cce6cf4d","fusion-review-5.js?v=476660a8bb","fusion-review-6.js?v=d963e592a1","fusion-review-7.js?v=b714783cd9","physics-review.js?v=1500f0f813","reasoning-1.js?v=5b2b451f18","reasoning-2.js?v=7ecd293e8f","reasoning-3.js?v=61d19044b4","reasoning-4.js?v=ced619d21e","reasoning-5.js?v=30b2b50ff6","practice.js?v=3c59428d12","supabase.min.js","cloud-config.js","cloud-core.js","cloud.js?v=14732eb","manifest.webmanifest","privacy.html","revision-notes.html","favicon.png","icon-192.png","icon-512.png"];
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

