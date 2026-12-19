// Service Worker: uygulamanın internetsiz de açılmasını ve telefona kurulabilmesini sağlar.
// Dosyalarda değişiklik yaptığında SURUM numarasını artır ki telefon yeni sürümü alsın.
const SURUM = "akilli-kiler-v4";
const DOSYALAR = [
  "./", "./index.html", "./style.css", "./app.js", "./urunler.js", "./veri.js", "./firebase-ayar.js",
  "./manifest.json", "./icon-192.png", "./icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(DOSYALAR)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((anahtarlar) =>
      Promise.all(anahtarlar.filter((a) => a !== SURUM).map((a) => caches.delete(a)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);

  // Firebase kütüphane dosyaları: bir kez indir, sonra kayıtlı kopyayı kullan
  // (böylece internet yokken de uygulama bulut modunda açılır)
  if (url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) {
    e.respondWith(
      caches.match(e.request).then((kayitli) =>
        kayitli ||
        fetch(e.request).then((cevap) => {
          const kopya = cevap.clone();
          caches.open(SURUM).then((c) => c.put(e.request, kopya));
          return cevap;
        })
      )
    );
    return;
  }

  // Firebase veritabanı bağlantılarına karışma
  if (url.origin !== self.location.origin) return;

  // Kendi dosyalarımız: önce internetten dene, olmazsa kayıtlı kopyayı kullan
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
