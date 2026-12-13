const C='internat-v4',A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
// تثبيت: كل ملف على حدة، فغياب ملف واحد (أيقونة مثلًا) لا يُفشل تخزين الباقي
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(A.map(u=>c.add(new Request(u,{cache:'reload'}))))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('internat')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  // لا نتدخل في: غير GET، طلبات Range (الصوت)، وأي موقع آخر (ملفات القرآن الصوتية، مزامنة فايربيس)
  if(r.method!=='GET'||r.headers.has('range')||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{
    if(res.ok&&res.status===200){const k=res.clone();caches.open(C).then(c=>c.put(r,k)).catch(()=>{})}
    return res;
  }).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):null)).then(m=>m||Response.error())));
});
importScripts('bgfetch.js');
