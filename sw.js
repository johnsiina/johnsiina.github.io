/* Программа открывается и без интернета: после первого открытия вся она лежит в памяти телефона. Записывает её туда ../../src/app.js, он же говорит, когда всё готово.
   Номер ниже ставит сборка, у каждой версии он свой. Телефон при открытии сверяет только этот маленький файл, и если номер сменился, скачивает новую версию. Она включится при следующем открытии. */
const CACHE = "ablation-3c2d957531", FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"], HOME = new URL("./", location).href, OWN = new Set(FILES.map(f => new URL(f, location).href));
addEventListener("install", e => { skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
addEventListener("activate", e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith("ablation-") && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
/* из памяти идут только свои шесть файлов. Соседние страницы того же адреса открываются как обычно */
addEventListener("fetch", e => {
  const u = new URL(e.request.url); u.search = u.hash = ""; const key = u.href === HOME + "index.html" ? HOME : u.href;
  if (e.request.method === "GET" && OWN.has(key)) e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(kept => kept || fetch(e.request)));
});
