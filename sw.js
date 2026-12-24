// Άλλαξε την έκδοση όταν αλλάζουν fonts ή εικονίδια
const CACHE='gconomy-1';
const FILES=[
  "./",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "fonts/commissioner-latin-400-normal.woff2",
  "fonts/commissioner-latin-500-normal.woff2",
  "fonts/commissioner-latin-600-normal.woff2",
  "fonts/commissioner-greek-400-normal.woff2",
  "fonts/commissioner-greek-500-normal.woff2",
  "fonts/commissioner-greek-600-normal.woff2"
];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('gconomy-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  if(r.mode==='navigate'){
    // Πρώτα δίκτυο (έως 3 δευτ.) για νέα έκδοση, αλλιώς το αποθηκευμένο
    e.respondWith((async()=>{const c=await caches.open(CACHE);
      try{const n=await fetch('./',{cache:'no-cache',signal:AbortSignal.timeout(3000)});if(n.ok){await c.put('./',n.clone());return n}}catch{}
      return await c.match('./')||fetch(r)})());
    return;
  }
  // Η ανάγνωση αποδείξεων είναι μεγάλη: αποθηκεύεται μόνο αν τη χρησιμοποιήσει κάποιος
  e.respondWith((async()=>{const c=await caches.open(CACHE),m=await c.match(r);if(m)return m;const n=await fetch(r);if(n.ok&&r.url.includes('/ocr/'))await c.put(r,n.clone());return n})());
});
