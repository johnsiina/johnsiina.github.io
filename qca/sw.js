/* Программа открывается и без интернета: после первого открытия вся она лежит в памяти телефона. Записывает её туда ../../src/app.js, он же говорит, когда всё готово.
   Номер ниже ставит сборка, у каждой версии он свой. Телефон при открытии сверяет только этот маленький файл, и если номер сменился, скачивает новую версию. Она включится при следующем открытии. */
const CACHE = "qca-a1e6f83285", FILES = ["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"], HOME = new URL("./", location).href, OWN = new Set(FILES.map(f => new URL(f, location).href)), SHARE = HOME + "share";
addEventListener("install", e => { skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
/* рядом на том же адресе живут другие программы, их копии не трогаем */
addEventListener("activate", e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => /^qca-[0-9a-f]+$/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
/* запись, которой поделились из другой программы (Android): файлы ждут в памяти, пока страница их не заберёт, и сразу стираются */
const take = async q => { const c = await caches.open("qca-shared"), form = await q.formData(); let n = 0; for (const f of form.getAll("files")) if (f && f.name !== undefined) await c.put(`${HOME}shared/${n++}/${encodeURIComponent("запись" + (/((\.[a-z0-9]{1,5})?\.\d{3}|\.[a-z0-9]{1,5})$/i.exec(f.name || "") || [""])[0])}`, new Response(f)); return Response.redirect("./?shared=" + n, 303); };
/* из памяти идут только свои файлы, соседние страницы того же адреса открываются как обычно */
addEventListener("fetch", e => {
  const u = new URL(e.request.url); u.search = u.hash = ""; if (e.request.method === "POST" && u.href === SHARE) return e.respondWith(take(e.request)); const key = u.href === HOME + "index.html" ? HOME : u.href;
  if (e.request.method === "GET" && OWN.has(key)) e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(kept => kept || fetch(e.request)));
});
