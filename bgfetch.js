self.addEventListener('message',e=>{if(e.data==='bgping'&&e.source)e.source.postMessage('bgok')});
const put=(k,b)=>new Promise((ok,no)=>{const q=indexedDB.open('internat-docs',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>no(q.error);q.onsuccess=()=>{const d=q.result,t=d.transaction('f','readwrite');t.objectStore('f').put(b,k);t.oncomplete=()=>{d.close();ok()};t.onerror=()=>no(t.error)}});
// يحفظ كل سورة اكتملت، ويتجاوز الفاشلة بدل أن يتوقف عندها
async function saveAll(bf){
  const rid=bf.id.split(':')[1];let n=0;
  for(const rec of await bf.matchAll()){
    try{
      const r=await rec.responseReady;if(!r||!r.ok)continue;
      const m=rec.request.url.match(/(\d{3})\.mp3/);
      if(m){await put('q:'+rid+':'+(+m[1]),await r.blob());n++}
    }catch(x){}
  }
  return n;
}
self.addEventListener('backgroundfetchsuccess',e=>{e.waitUntil(saveAll(e.registration).then(()=>e.updateUI({title:'اكتمل التنزيل ✓'})))});
self.addEventListener('backgroundfetchfail',e=>{e.waitUntil(saveAll(e.registration).then(n=>e.updateUI({title:n?'اكتمل جزء من التنزيل ('+n+' سورة)':'تعذّر التنزيل'})))});
self.addEventListener('backgroundfetchabort',e=>{e.waitUntil(saveAll(e.registration).catch(()=>{}))});
self.addEventListener('backgroundfetchclick',e=>{e.waitUntil(clients.openWindow('./'))});
