// =============================================================
// AKILLI KİLER – BİLDİRİMLER
// =============================================================
// Bu dosyayı hem sayfa (index.html) hem de Service Worker (sw.js) kullanır.
//
// Nasıl çalışıyor?
//   1) Sayfa, dolaptaki ürünlerin son tarihlerini bir "plan" olarak kaydeder.
//   2) bildirimKontrol() planı okur, eşiğe (örn. 3 gün kala) giren ürünleri bulur ve
//      hepsini TEK bildirimde toplar.
//   3) Aynı ürün + aynı tarih + aynı eşik için ikinci kez bildirim gönderilmez.
//
// Ne zaman kontrol edilir?
//   - Uygulama açılınca ve açık kaldığı sürece saatte bir (tüm cihazlar)
//   - Uygulama kapalıyken: sadece uygulama kuruluysa, Chrome/Edge'de (Android, Windows, Mac)
//     tarayıcının uygun gördüğü zamanda. iPhone bunu desteklemez.
//
// Plan, Service Worker localStorage okuyamadığı için Cache deposunda tutulur.
// =============================================================

const BILDIRIM_DEPOSU = "akilli-kiler-bildirim";
const PLAN_ADRESI = "./bildirim-plani.json";
const BOS_PLAN = { acik: false, esikler: [], urunler: [], gonderilen: [] };

async function planOku() {
  const depo = await caches.open(BILDIRIM_DEPOSU);
  const cevap = await depo.match(PLAN_ADRESI);
  return cevap ? { ...BOS_PLAN, ...(await cevap.json()) } : { ...BOS_PLAN };
}

async function planYaz(plan) {
  const depo = await caches.open(BILDIRIM_DEPOSU);
  await depo.put(PLAN_ADRESI, new Response(JSON.stringify(plan)));
}

// Sayfa ve Service Worker aynı anda yazıp birbirini bozmasın
function planKilidi(is) {
  return navigator.locks ? navigator.locks.request("akilli-kiler-plan", is) : is();
}

function planGuncelle(degisen) {
  return planKilidi(async () => planYaz({ ...(await planOku()), ...degisen }));
}

function kacGunKaldi(tarih) {           // "2026-12-30" -> bugünden itibaren gün
  const [y, a, g] = tarih.split("-").map(Number);
  const b = new Date();
  return Math.round((new Date(y, a - 1, g) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 86400000);
}

function kalanMetni(kalan) {
  if (kalan === 0) return "bugün son gün";
  if (kalan === 1) return "yarın son gün";
  return `${kalan} gün kaldı`;
}

// Bildirilecek ürünleri bulur (bildirimi göndermez)
function bildirilecekler(plan) {
  const esikler = [...plan.esikler].sort((x, y) => x - y);
  const sonuc = [];
  for (const u of plan.urunler) {
    const kalan = kacGunKaldi(u.son);
    if (kalan < 0) continue;
    const esik = esikler.find((e) => kalan <= e);   // girilen en yakın eşik
    if (esik === undefined) continue;
    const anahtar = `${u.id}|${u.son}|${esik}`;
    if (!plan.gonderilen.includes(anahtar)) sonuc.push({ ad: u.ad, kalan, anahtar });
  }
  return sonuc.sort((x, y) => x.kalan - y.kalan);
}

function bildirimKontrol(kayit) {
  return planKilidi(async () => {
    const plan = await planOku();
    if (!plan.acik || typeof Notification === "undefined" || Notification.permission !== "granted") return 0;

    const yeni = bildirilecekler(plan);
    if (yeni.length === 0) return 0;

    const satirlar = yeni.slice(0, 4).map((u) => `${u.ad}: ${kalanMetni(u.kalan)}`);
    if (yeni.length > 4) satirlar.push(`ve ${yeni.length - 4} ürün daha`);

    await kayit.showNotification(
      yeni.length === 1 ? "Bir ürünün tarihi yaklaşıyor" : `${yeni.length} ürünün tarihi yaklaşıyor`,
      { body: satirlar.join("\n"), icon: "icon-192.png", tag: "son-tarih", renotify: true, lang: "tr" }
    );

    // Tarihi geçmiş kayıtları at, yenileri ekle
    plan.gonderilen = plan.gonderilen
      .filter((a) => kacGunKaldi(a.split("|")[1]) >= 0)
      .concat(yeni.map((u) => u.anahtar));
    await planYaz(plan);
    return yeni.length;
  });
}
