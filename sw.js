// Garde l'appli disponible hors connexion. VERSION change à chaque mise à jour.
const VERSION='comptes-7feb1dfd59',FILES=['./','index.html','app.js?v=7feb1dfd59','gabarito.woff2','figtree.woff2','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const fill=()=>caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
// Ne supprime que ses propres caches : d'autres applis partagent la même adresse.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('comptes-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 if(e.request.mode==='navigate')return e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)e.waitUntil(caches.has(VERSION).then(h=>h||fill()).catch(()=>{}));return r}).catch(()=>caches.match('index.html')));
 e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
