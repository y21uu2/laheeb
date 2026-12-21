/* اللهيب — service worker: precaches the whole game so it boots and plays with no network. */
const V='laheeb-v1.7.56';
const FILES=['./','index.html','manifest.webmanifest','icon-192.svg','icon-512.svg','soldier.bin','sold_tex1.jpg','voices.json','voices.mp3','amb_radio.wav','amb_dogs.wav'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;
  e.respondWith(
    caches.match(r,{ignoreSearch:true}).then(hit=>{
      if(hit)return hit;
      return fetch(r).then(res=>{
        if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
        return res;
      }).catch(()=>caches.match('index.html'));
    })
  );
});
