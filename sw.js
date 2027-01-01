const CACHE_NAME = "mina-namaz-v13";
const ASSETS = [
  "./",
  "./DancingScript.ttf",
  "./?v=10",
  "./logo.svg?v=13",
  "./index.html?v=13",
  "./styles.css?v=13",
  "./app.js?v=13",
  "./manifest.json?v=13",
  "./icon-192.png?v=13",
  "./icon-512.png?v=13"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(ks.filter((k) => /^mina-namaz-v[0-9]+$/.test(k) && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.open(CACHE_NAME).then(cache=>cache.match(e.request)).then((r) => r || fetch(e.request)));
});

let queue=Promise.resolve();
function remind(day,local=false){
  queue=queue.catch(()=>{}).then(async()=>{
    const now=new Date();
    const today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");
    if(day!==today||now.getHours()<21)return;
    const cache=await caches.open("mina-settings-"+self.registration.scope);
    const settings=await (await cache.match("./reminder-state"))?.json();
    if(!local && settings && (!settings.enabled||settings.skip===day))return;
    if(await (await cache.match("./last-notice"))?.text()===day)return;
    await self.registration.showNotification("Mina Namaz",{body:"Bugün işaretle yapmayı unuttun galiba 🌸",icon:"./icon-192.png?v=13",tag:"mina-"+day});
    await cache.put("./last-notice",new Response(day));
  });
  return queue;
}
self.addEventListener("message",e=>{if(e.data?.type==="remind")e.waitUntil(remind(e.data.day,true).then(()=>e.ports[0].postMessage(true),()=>e.ports[0].postMessage(false)));});
self.addEventListener("push",e=>e.waitUntil(remind(e.data.json().day)));
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(list=>list.length?list[0].focus():clients.openWindow(self.registration.scope)));
});

