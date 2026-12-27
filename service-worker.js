const V='gps-v10';
const SHELL=['./','index.html','invoice.html','style.css','script.js','shared.js','loader.js','install.js','manifest.json','site-data.json',
'assets/video/splash.mp4','assets/images/bottle.jpg','assets/images/bottle-sm.jpg','assets/images/logo.jpg','assets/images/hero.jpg','assets/images/features.jpg','assets/images/banner2.jpg',
'assets/images/tile1.jpg','assets/images/tile2.jpg','assets/images/tile3.jpg','assets/images/tile4.jpg','assets/images/tile5.jpg','assets/images/tile6.jpg',
'assets/icons/icon-192.png','assets/icons/icon-512.png','assets/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>0)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  if(/\.mp4$/i.test(u.pathname)){
    e.respondWith(caches.match(u.href,{ignoreSearch:true}).then(async h=>{
      if(!h)return fetch(r).catch(()=>new Response('',{status:504}));
      const rg=r.headers.get('range'); if(!rg)return h;
      const buf=await h.arrayBuffer(),m=/bytes=(\d*)-(\d*)/.exec(rg),s=+m[1]||0,en=m[2]?+m[2]:buf.byteLength-1;
      return new Response(buf.slice(s,en+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Range':'bytes '+s+'-'+en+'/'+buf.byteLength,'Accept-Ranges':'bytes'}});
    }));return;
  }
  if(/\.(png|jpe?g|webp|svg|ico|mp4)$/i.test(u.pathname)){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>undefined)));return;
  }
  const key=u.pathname.endsWith('site-data.json')?'site-data.json':r;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(key,cp))}return res})
    .catch(()=>caches.match(key,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?caches.match('index.html'):undefined))));
});
