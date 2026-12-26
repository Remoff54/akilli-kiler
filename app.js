// =============================================================
// AKILLI KİLER – UYGULAMA MANTIĞI (Sürüm 0.6)
// =============================================================
// Veriler veri.js üzerinden kaydedilir: Firebase ayarlıysa bulutta (aynı rumuzla
// giren tüm cihazlar aynı listeyi görür), değilse sadece bu cihazda.
// =============================================================


const el = (id) => document.getElementById(id);   // kısayol


// ------------------ 1) TARİH YARDIMCILARI ------------------
// Tarihleri "YYYY-AA-GG" metni olarak saklıyoruz (örn: "2026-11-14").

function bugun() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function tarihOku(metin) {            // "2026-11-14" -> Date
  const [y, a, g] = metin.split("-").map(Number);
  return new Date(y, a - 1, g);
}

function tarihYaz(d) {                // Date -> "2026-11-14"
  const a = String(d.getMonth() + 1).padStart(2, "0");
  const g = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${a}-${g}`;
}

function gunEkle(d, gun) {
  const yeni = new Date(d);
  yeni.setDate(yeni.getDate() + Math.round(gun));
  return yeni;
}

function gunFarki(baslangic, bitis) { // iki tarih arasında kaç gün var
  return Math.round((bitis - baslangic) / 86400000);
}

function guzelTarih(d) {              // 14.11.2026
  return d.toLocaleDateString("tr-TR");
}


// ------------------ 2) VERİ SAKLAMA ------------------
// Veri kaydetme/okuma işleri veri.js dosyasında (yerel mod + bulut modu).


// ------------------ 3) VERİTABANINDA ÜRÜN BULMA ------------------

function urunBul(ad) {
  const aranan = ad.trim().toLocaleLowerCase("tr-TR");
  return URUNLER.find(u => u.ad.toLocaleLowerCase("tr-TR") === aranan) || null;
}


// ------------------ 4) SON TARİH HESABI (projenin kalbi) ------------------
// Birden fazla "aday tarih" olabilir. Hangisi DAHA ERKENSE o geçerlidir:
//   a) Paketteki SKT
//   b) Taze ürün tahmini: eklenme tarihi + (saklama yerine göre gün × olgunluk çarpanı)
//   c) Açıldıysa: açılış tarihi + açıldıktan sonraki gün

function sonTarihHesapla(urun) {
  const adaylar = [];

  // a) SKT
  if (urun.skt) {
    adaylar.push({ tarih: tarihOku(urun.skt), neden: "SKT" });
  }

  // b) Taze ürün tahmini
  if (urun.tur === "taze") {
    const veri = urunBul(urun.ad);
    if (veri) {
      let gun = urun.yer === "buzdolabi" ? veri.buzdolabi : veri.oda;
      if (gun == null) gun = urun.yer === "buzdolabi" ? veri.oda : veri.buzdolabi; // yedek
      if (gun != null) {
        const carpan = OLGUNLUK_CARPANI[urun.olgunluk] || 1;
        adaylar.push({
          tarih: gunEkle(tarihOku(urun.eklenme), gun * carpan),
          neden: "Tahmin",
        });
      }
    }
  }

  // c) Açıldıktan sonra
  if (urun.acildi && urun.acilis && urun.acildiktanGun != null) {
    adaylar.push({
      tarih: gunEkle(tarihOku(urun.acilis), urun.acildiktanGun),
      neden: "Açıldıktan sonra",
    });
  }

  if (adaylar.length === 0) return null;      // hesaplanamadı
  adaylar.sort((x, y) => x.tarih - y.tarih);  // en erken tarih başa
  return adaylar[0];
}

function kalanGun(urun) {
  const son = sonTarihHesapla(urun);
  return son ? gunFarki(bugun(), son.tarih) : null;
}


// ------------------ 5) LİSTEYİ ÇİZME ------------------

let aktifFiltre = "hepsi";
let aramaMetni = "";

// Raflar: en acil olan en üstte. Ürün, koşulu sağlayan İLK rafa konur.
const RAFLAR = [
  { sinif: "gecti",  baslik: "Süresi geçti",        uyar: (k) => k !== null && k < 0 },
  { sinif: "kritik", baslik: "Önce bunları tüket",  uyar: (k) => k !== null && k <= 3 },
  { sinif: "yakin",  baslik: "Bu hafta",            uyar: (k) => k !== null && k <= 7 },
  { sinif: "dikkat", baslik: "Bu ay",               uyar: (k) => k !== null && k <= 30 },
  { sinif: "",       baslik: "Daha vakti var",      uyar: () => true },
];

function kalanYazisi(kalan) {
  if (kalan === null) return "Tarih yok";
  if (kalan < 0) return `${-kalan} gün geçti`;
  if (kalan === 0) return "Bugün son gün";
  if (kalan === 1) return "Yarın son gün";
  return `${kalan} gün kaldı`;
}

// Soldaki etiket: büyük rakam + kısa açıklama
function etiketIcerigi(kalan) {
  if (kalan === null) return `<b>?</b>tarih yok`;
  if (kalan < 0) return `<b>${-kalan}</b>gün geçti`;
  if (kalan === 0) return `<b class="yazi">Bugün</b>son gün`;
  return `<b>${kalan}</b>gün kaldı`;
}

function kucukHarf(metin) {
  return metin.toLocaleLowerCase("tr-TR");
}

function listeyiCiz() {
  const alan = el("urun-listesi");
  alan.innerHTML = "";

  // Arama kutusu ancak liste uzayınca işe yarar
  const aramaVar = dolap.length > 6;
  el("arama-alani").classList.toggle("gizli", !aramaVar);
  const aranan = aramaVar ? kucukHarf(aramaMetni.trim()) : "";

  // Filtrele ve kalan güne göre sırala (en acil en üstte)
  const gosterilecek = dolap
    .filter(u => aktifFiltre === "hepsi" || u.yer === aktifFiltre)
    .filter(u => kucukHarf(u.ad).includes(aranan))
    .map(urun => ({ urun, kalan: kalanGun(urun) }))
    .sort((a, b) => (a.kalan ?? 99999) - (b.kalan ?? 99999));

  // Boş ekran
  el("bos-mesaj").classList.toggle("gizli", gosterilecek.length > 0);
  el("bos-ekle").classList.toggle("gizli", dolap.length > 0);
  el("bos-yazi").textContent =
    dolap.length === 0 ? "Dolabın boş. Ürünlerini ekle, son tarihlerini biz takip edelim."
    : aranan ? "Bu adla bir ürün yok."
    : "Burada ürün yok.";

  let kalanlar = gosterilecek;
  for (const raf of RAFLAR) {
    const raftakiler = kalanlar.filter(x => raf.uyar(x.kalan));
    kalanlar = kalanlar.filter(x => !raf.uyar(x.kalan));
    if (raftakiler.length === 0) continue;

    const bolum = document.createElement("section");
    bolum.className = "raf " + raf.sinif;
    bolum.innerHTML = `<h2>${raf.baslik}<span>${raftakiler.length} ürün</span></h2><ul></ul>`;
    raftakiler.forEach(x => bolum.querySelector("ul").appendChild(urunSatiri(x.urun, x.kalan)));
    alan.appendChild(bolum);
  }

  istatistikCiz();
  bildirimPlaniniYenile();
}

function urunSatiri(urun, kalan) {
  const son = sonTarihHesapla(urun);
  const li = document.createElement("li");
  li.className = "urun";
  li.innerHTML = `
    <div class="etiket">${etiketIcerigi(kalan)}</div>
    <div class="urun-orta">
      <div class="urun-adi"></div>
      <div class="urun-detay yer"></div>
      <div class="urun-detay tarih"></div>
      ${urun.acildi ? "" : `<button class="btn-ac">${urun.tur === "taze" ? "Kestim" : "Açtım"}</button>`}
    </div>
    <div class="urun-butonlar">
      <button class="btn-tukettim"><svg class="simge" aria-hidden="true"><use href="#s-tik"/></svg>Tükettim</button>
      <button class="btn-attim"><svg class="simge" aria-hidden="true"><use href="#s-cop"/></svg>Attım</button>
    </div>`;

  // Kullanıcının yazdıkları textContent ile basılır (güvenli yazdırma)
  const yer = urun.yer === "buzdolabi" ? "Buzdolabı" : "Kiler";
  const durum = urun.acildi ? (urun.tur === "taze" ? "kesilmiş" : "açık") : "";
  li.querySelector(".urun-adi").textContent = urun.ad;
  li.querySelector(".yer").textContent = [yer, durum, urun.miktar].filter(Boolean).join(", ");
  li.querySelector(".tarih").textContent = son ? `${son.neden}: ${guzelTarih(son.tarih)}` : "";

  const acButonu = li.querySelector(".btn-ac");
  if (acButonu) acButonu.onclick = () => urunuAc(urun.id);
  const tukettim = li.querySelector(".btn-tukettim"), attim = li.querySelector(".btn-attim");
  tukettim.setAttribute("aria-label", `${urun.ad}: tükettim`);
  attim.setAttribute("aria-label", `${urun.ad}: attım`);
  tukettim.onclick = () => urunuKaldir(urun.id, "tuketildi");
  attim.onclick = () => urunuKaldir(urun.id, "atildi");
  return li;
}

// Bu ayki tüketilen / atılan ürün sayısı -> H1 hipotezi için veri
function istatistikCiz() {
  const buAy = tarihYaz(bugun()).slice(0, 7); // "2026-11"
  const ayinKayitlari = gecmis.filter(k => k.tarih.startsWith(buAy));
  const tuketilen = ayinKayitlari.filter(k => k.sonuc === "tuketildi").length;
  const atilan = ayinKayitlari.filter(k => k.sonuc === "atildi").length;
  el("istatistik").textContent = ayinKayitlari.length
    ? `Bu ay ${tuketilen} tüketildi, ${atilan} atıldı`
    : dolap.length ? `Dolapta ${dolap.length} ürün var` : "";
}


// ------------------ 6) ÜRÜN İŞLEMLERİ ------------------

function urunuAc(id) {
  const urun = dolap.find(u => u.id === id);
  if (!urun) return;

  let gun = urun.acildiktanGun;
  if (gun == null) {
    const veri = urunBul(urun.ad);
    gun = veri ? veri.acildiktan : null;
  }
  if (gun != null) {
    acildiKaydet(urun, gun);
    return;
  }

  // Süre bilinmiyor: kullanıcıya sor
  const pencere = el("gun-penceresi");
  el("gun-baslik").textContent = urun.ad;
  el("gun-girisi").value = "";
  pencere.returnValue = "";
  pencere.onclose = () => {
    if (pencere.returnValue !== "tamam") return;            // vazgeçti
    const girilen = parseInt(el("gun-girisi").value, 10);
    acildiKaydet(urun, isNaN(girilen) ? null : girilen);
  };
  pencere.showModal();
}

function acildiKaydet(urun, gun) {
  const eskiGun = urun.acildiktanGun ?? null;
  veriUrunGuncelle(urun.id, { acildi: true, acilis: tarihYaz(bugun()), acildiktanGun: gun });
  geriCubuguGoster(`${urun.ad}: ${urun.tur === "taze" ? "kesildi" : "açıldı"}`, () =>
    veriUrunGuncelle(urun.id, { acildi: false, acilis: null, acildiktanGun: eskiGun }));
}

function urunuKaldir(id, sonuc) {
  const urun = dolap.find(u => u.id === id);
  if (!urun) return;

  // Geçmişe kaydet: hangi ürün, ne oldu, son tarihe kaç gün kala / geçe
  veriUrunKaldir(id, {
    ad: urun.ad,
    yer: urun.yer,
    sonuc: sonuc,                    // "tuketildi" veya "atildi"
    tarih: tarihYaz(bugun()),
    kalanGun: kalanGun(urun),
  });

  geriCubuguGoster(`${urun.ad} ${sonuc === "tuketildi" ? "tüketildi" : "atıldı"}`, () =>
    veriKaldirmayiGeriAl(urun));
}

// Yanlış dokunma araştırma verisini bozmasın diye her işlem 6 saniye geri alınabilir
let geriZamanlayici = null;

function geriCubuguGoster(yazi, geriAl) {
  const cubuk = el("geri-cubugu");
  el("geri-yazi").textContent = yazi;
  el("geri-al").classList.toggle("gizli", !geriAl);
  el("geri-al").onclick = () => {
    cubuk.classList.remove("acik");
    geriAl();
  };
  cubuk.classList.add("acik");
  clearTimeout(geriZamanlayici);
  geriZamanlayici = setTimeout(() => cubuk.classList.remove("acik"), geriAl ? 6000 : 2500);
}


// ------------------ 7) EKLEME FORMU ------------------

function seciliDeger(ad) {
  const s = document.querySelector(`input[name="${ad}"]:checked`);
  return s ? s.value : null;
}

// Kutu boşken sık alınanlar, yazınca eşleşen ürünler gösterilir
const SIK_ALINANLAR = ["Domates", "Salatalık", "Muz", "Elma", "Ekmek", "Yoğurt", "Yumurta", "Beyaz peynir"];

function onerileriCiz() {
  const yazilan = kucukHarf(el("urun-adi").value.trim());
  let adlar;
  if (!yazilan) {
    adlar = SIK_ALINANLAR;
  } else if (urunBul(yazilan)) {
    adlar = [];                                  // ürün zaten seçildi
  } else {
    const eslesen = URUNLER.map(u => u.ad).filter(ad => kucukHarf(ad).includes(yazilan));
    eslesen.sort((x, y) => !kucukHarf(x).startsWith(yazilan) - !kucukHarf(y).startsWith(yazilan));
    adlar = eslesen.slice(0, 6);
  }
  el("urun-onerileri").innerHTML = adlar.map(ad => `<button type="button">${ad}</button>`).join("");
}

// Form her değiştiğinde ekranı güncelle
function formuGuncelle() {
  const ad = el("urun-adi").value;
  const veri = urunBul(ad);
  const taze = veri && veri.tur === "taze";
  const yer = seciliDeger("yer");

  // Bilgi kutusu
  const kutu = el("bilgi-kutusu");
  if (veri) {
    const oneriYazi = veri.oneri === "buzdolabi" ? "Buzdolabı" : "Kiler";
    let sureYazi = "";
    if (taze) {
      const b = veri.buzdolabi != null ? `Buzdolabında yaklaşık ${veri.buzdolabi} gün` : "Buzdolabı önerilmez";
      const o = veri.oda != null ? `dışarıda yaklaşık ${veri.oda} gün` : "dışarıda önerilmez";
      sureYazi = `<p>${b}, ${o}.</p>`;
    } else if (veri.acildiktan != null) {
      sureYazi = `<p>Açıldıktan sonra yaklaşık ${veri.acildiktan} gün.</p>`;
    }
    kutu.innerHTML = `<p><b>Önerilen yer: ${oneriYazi}</b></p>${sureYazi}<p>${veri.not}</p>`;
    kutu.classList.remove("gizli");
  } else {
    kutu.classList.add("gizli");
  }

  // Yanlış yer uyarısı
  const uyari = el("yer-uyarisi");
  if (veri && yer && yer !== veri.oneri) {
    const nereye = veri.oneri === "buzdolabi" ? "buzdolabında" : "kilerde (oda sıcaklığında)";
    uyari.innerHTML = `${veri.ad} genellikle <b>${nereye}</b> daha iyi saklanır.`;
    uyari.classList.remove("gizli");
  } else {
    uyari.classList.add("gizli");
  }

  // Taze ürünse olgunluk göster, SKT isteğe bağlı olsun
  el("olgunluk-alani").classList.toggle("gizli", !taze);
  el("skt-etiketi").textContent = taze
    ? "Son kullanma tarihi (paketliyse gir, değilse boş bırak)"
    : "Son kullanma tarihi (SKT)";
  el("acildi-etiketi").textContent = taze ? "Kesildi / açıldı" : "Kapağı açıldı";

  // Açıldı alanı
  el("acilis-alani").classList.toggle("gizli", !el("acildi").checked);

  el("form-hatasi").textContent = "";

  // Canlı tahmin önizlemesi
  const onizleme = formdanUrunOlustur();
  const son = onizleme ? sonTarihHesapla(onizleme) : null;
  el("tahmin-sonucu").textContent = son
    ? `Son tüketim: ${guzelTarih(son.tarih)} (${kalanYazisi(gunFarki(bugun(), son.tarih))})`
    : "";
}

// Ürün seçilince önerilen yeri ve açıldıktan sonraki süreyi otomatik doldur
function urunSecildi() {
  const veri = urunBul(el("urun-adi").value);
  if (veri) {
    document.querySelector(`input[name="yer"][value="${veri.oneri}"]`).checked = true;
    el("acildiktan-gun").value = veri.acildiktan ?? "";
  }
  formuGuncelle();
}

function formdanUrunOlustur() {
  const ad = el("urun-adi").value.trim();
  if (!ad) return null;
  const veri = urunBul(ad);
  const acildi = el("acildi").checked;
  const gunDegeri = el("acildiktan-gun").value;

  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    ad: veri ? veri.ad : ad,
    tur: veri ? veri.tur : "paketli",   // veritabanında yoksa paketli kabul et
    yer: seciliDeger("yer"),
    eklenme: tarihYaz(bugun()),
    skt: el("skt").value || null,
    olgunluk: veri && veri.tur === "taze" ? seciliDeger("olgunluk") : null,
    acildi: acildi,
    acilis: acildi ? (el("acilis-tarihi").value || tarihYaz(bugun())) : null,
    acildiktanGun: gunDegeri === "" ? null : Number(gunDegeri),
    miktar: el("miktar").value.trim(),
  };
}

function formuGonder(e) {
  e.preventDefault();
  const urun = formdanUrunOlustur();
  if (!urun) {
    el("form-hatasi").textContent = "Ürün adını yaz.";
    el("urun-adi").focus();
    return;
  }

  // Paketli ürünlerde SKT zorunlu (açılmışsa ve süre girildiyse SKT'siz de olur)
  if (urun.tur === "paketli" && !urun.skt && !(urun.acildi && urun.acildiktanGun != null)) {
    el("form-hatasi").textContent = "Son kullanma tarihini gir.";
    el("skt").focus();
    return;
  }

  veriUrunEkle(urun);

  // Formu sıfırla ve listeye dön
  el("ekle-formu").reset();
  el("acilis-tarihi").value = tarihYaz(bugun());
  onerileriCiz();
  formuGuncelle();
  sayfaGoster("sayfa-liste");
  geriCubuguGoster(`${urun.ad} dolaba eklendi`);
}


// ------------------ 8) SAYFA GEÇİŞLERİ ------------------

function sayfaGoster(id) {
  document.querySelectorAll(".sayfa").forEach(s => s.classList.toggle("aktif", s.id === id));
  document.querySelectorAll(".menu").forEach(m => {
    m.classList.toggle("secili", m.dataset.sayfa === id);
    if (m.dataset.sayfa === id) m.setAttribute("aria-current", "page");
    else m.removeAttribute("aria-current");
  });
  document.body.dataset.sayfa = id;
  window.scrollTo(0, 0);
}


// ------------------ 9) GİRİŞ EKRANI VE BAĞLANTI DURUMU ------------------

let girisModu = "giris";   // "giris" veya "kayit"

function girisEkraniGoster(goster) {
  el("giris-ekrani").classList.toggle("gizli", !goster);
  if (goster) setTimeout(() => el("giris-rumuz").focus(), 50);
}

function girisModuSec(mod) {
  girisModu = mod;
  const kayit = mod === "kayit";
  document.querySelectorAll(".sekme").forEach(s => s.classList.toggle("secili", s.dataset.mod === mod));
  el("sifre-tekrar-alani").classList.toggle("gizli", !kayit);
  el("giris-sifre").autocomplete = kayit ? "new-password" : "current-password";
  el("giris-butonu").textContent = kayit ? "Hesap oluştur" : "Giriş yap";
  el("giris-aciklama").textContent = kayit
    ? "Aynı evdeki herkes bu hesapla girerse hepiniz aynı dolabı görürsünüz."
    : "Telefondan, bilgisayardan veya tabletten aynı dolabı görürsün.";
  el("sifremi-unuttum").classList.toggle("gizli", kayit);
  girisNotuCiz();
  girisMesaji("");
}

// Kayıtta: rumuzla açılan hesabın şifresi sıfırlanamaz, kullanıcıyı baştan uyar
function girisNotuCiz() {
  el("giris-not").textContent = el("giris-rumuz").value.includes("@")
    ? "Şifreni unutursan bu e-postaya sıfırlama bağlantısı gönderebiliriz."
    : "Rumuzla açılan hesabın şifresi sıfırlanamaz. Unutma ihtimaline karşı e-posta yaz.";
}

async function sifremiUnuttumTiklandi() {
  try {
    const eposta = await sifreSifirla(el("giris-rumuz").value);
    girisMesaji(`${eposta} adresine sıfırlama bağlantısı gönderildi. Spam klasörüne de bak.`, true);
  } catch (hata) {
    girisMesaji(hata.message);
  }
}

function girisMesaji(metin, iyi = false) {
  el("giris-mesaj").textContent = metin;
  el("giris-mesaj").classList.toggle("iyi", iyi);
}

async function girisFormuGonderildi(e) {
  e.preventDefault();
  const r = el("giris-rumuz").value;
  const sifre = el("giris-sifre").value;
  const buton = el("giris-butonu");
  buton.disabled = true;

  try {
    if (girisModu === "kayit") {
      if (sifre !== el("giris-sifre2").value) throw new Error("Şifreler aynı değil.");
      girisMesaji("Hesap oluşturuluyor...", true);
      await hesapOlustur(r, sifre);
    } else {
      girisMesaji("Giriş yapılıyor...", true);
      await girisYap(r, sifre);
    }
    // Ekran, veri.js'teki onAuthStateChanged ile kendiliğinden kapanır
    el("giris-formu").reset();
    girisMesaji("");
  } catch (hata) {
    girisMesaji(hata.message);
  } finally {
    buton.disabled = false;
  }
}

// veri.js giriş durumu değişince bunu çağırır
function girisDurumuDegisti(k) {
  girisEkraniGoster(!k);
  if (!k) planGuncelle({ urunler: [], gonderilen: [] }).catch(() => {});   // önceki hesabın bildirimleri kalmasın
  hesapBilgisiCiz();
  listeyiCiz();
}

function hesapBilgisiCiz() {
  const girisli = BULUT_VAR && rumuz;
  el("hesap-bilgisi").textContent = girisli ? rumuz : BULUT_VAR ? "Giriş yapılmadı" : "Yerel mod";
  el("hesap-ipucu").textContent = girisli
    ? "Başka bir cihazda aynı dolabı görmek için orada da bu hesapla giriş yap. Çıkış yapınca ürünlerin silinmez."
    : BULUT_VAR ? "" : "Ürünler sadece bu cihazda saklanıyor.";
  el("cikis-butonu").classList.toggle("gizli", !girisli);
  baglantiDurumuGoster("tamam");
}

function baglantiDurumuGoster(durum, hata) {
  const yer = el("baglanti");
  yer.classList.toggle("hata", durum === "hata");
  if (!BULUT_VAR) yer.textContent = "Sadece bu cihazda";
  else if (!rumuz) yer.textContent = "";
  else if (!navigator.onLine) yer.textContent = "Çevrimdışı";
  else if (durum === "bekliyor") yer.textContent = "Gönderiliyor";
  else if (durum === "hata") {
    yer.textContent = "Bağlantı hatası";
    console.log("Firestore hatası:", hata);
  } else yer.textContent = "Eşitlendi";
}


// ------------------ 10) AYARLAR SAYFASI ------------------

function ayarlariCiz() {
  document.querySelectorAll(".tema").forEach(t => {
    t.classList.toggle("secili", t.dataset.tema === ayarlar.tema);
    t.setAttribute("aria-pressed", t.dataset.tema === ayarlar.tema);
  });

  const acik = bildirimAcikMi();
  el("bildirim-anahtari").checked = acik;
  el("bildirim-secenekleri").classList.toggle("gizli", !acik);
  document.querySelectorAll('input[name="esik"]').forEach(k => {
    k.checked = ayarlar.esikler.includes(Number(k.value));
  });
  el("bildirim-durumu").textContent = acik
    ? "Uygulamayı açtığında yaklaşan ürünleri haber verir. Android ve bilgisayarda kurulu uygulama, kapalıyken de ara sıra kontrol edebilir."
    : "Son tarihi yaklaşan ürünler için bu cihaza bildirim gelir.";
}

function bildirimAcikMi() {
  return ayarlar.bildirim && "Notification" in window && Notification.permission === "granted";
}

async function bildirimAnahtariDegisti() {
  if (!el("bildirim-anahtari").checked) {
    ayarKaydet({ bildirim: false });
    ayarlariCiz();
    await planGuncelle({ acik: false });
    return;
  }

  let engel = "";
  if (!("Notification" in window) || !("serviceWorker" in navigator)) {
    engel = /iPhone|iPad/.test(navigator.userAgent)
      ? "iPhone'da bildirim için önce uygulamayı kur: Safari'de Paylaş, sonra Ana Ekrana Ekle. Uygulamayı oradan açıp tekrar dene."
      : "Bu tarayıcı bildirimleri desteklemiyor. Chrome veya Edge ile dene.";
  } else if ((await Notification.requestPermission()) !== "granted") {
    engel = "Bildirim izni kapalı. Tarayıcının site ayarlarından bu site için bildirimlere izin ver, sonra tekrar aç.";
  }

  ayarKaydet({ bildirim: !engel });
  ayarlariCiz();
  if (engel) {
    el("bildirim-durumu").textContent = engel;
    return;
  }
  arkaPlanKontroluKur();
  bildirimPlaniniYenile();
}

// Uygulama kapalıyken kontrol (destekleyen tarayıcıda ve uygulama kuruluysa)
async function arkaPlanKontroluKur() {
  try {
    const kayit = await navigator.serviceWorker.ready;
    await kayit.periodicSync.register("son-tarih-kontrol", { minInterval: 12 * 60 * 60 * 1000 });
  } catch (e) {
    console.log("Arka plan kontrolü bu cihazda yok; uygulama açılınca kontrol edilecek.");
  }
}

// Dolap veya ayar değişince: planı güncelle, eşiğe giren ürün varsa haber ver
let planZamanlayici = null;

function bildirimPlaniniYenile() {
  clearTimeout(planZamanlayici);
  if (!bildirimAcikMi() || (BULUT_VAR && !kullanici)) return;
  planZamanlayici = setTimeout(async () => {
    const urunler = dolap
      .map(u => ({ id: u.id, ad: u.ad, son: sonTarihHesapla(u) }))
      .filter(u => u.son)
      .map(u => ({ ...u, son: tarihYaz(u.son.tarih) }));
    try {
      const kayit = await navigator.serviceWorker.ready;
      await planGuncelle({ acik: bildirimAcikMi(), esikler: ayarlar.esikler, urunler });
      await bildirimKontrol(kayit);
    } catch (e) {
      console.log("Bildirim kontrolü yapılamadı:", e);
    }
  }, 1500);
}

async function denemeBildirimi() {
  try {
    const kayit = await navigator.serviceWorker.ready;
    await kayit.showNotification("Akıllı Kiler", {
      body: "Bildirimler çalışıyor.", icon: "icon-192.png", tag: "deneme",
    });
    el("bildirim-durumu").textContent =
      "Deneme bildirimi gönderildi. Görmediysen cihazının bildirim ayarlarını ve Rahatsız Etmeyin modunu kontrol et.";
  } catch (e) {
    el("bildirim-durumu").textContent = "Bildirim gönderilemedi: " + e.message;
  }
}


// ------------------ 11) BAŞLANGIÇ ------------------

function baslat() {
  onerileriCiz();
  el("acilis-tarihi").value = tarihYaz(bugun());

  // Menü
  document.querySelectorAll(".menu").forEach(m =>
    m.addEventListener("click", () => sayfaGoster(m.dataset.sayfa)));

  // Filtreler
  document.querySelectorAll(".filtre").forEach(f =>
    f.addEventListener("click", () => {
      aktifFiltre = f.dataset.filtre;
      document.querySelectorAll(".filtre").forEach(x => x.classList.toggle("secili", x === f));
      listeyiCiz();
    }));

  // Form olayları
  el("urun-adi").addEventListener("change", urunSecildi);
  el("urun-adi").addEventListener("input", () => { onerileriCiz(); formuGuncelle(); });
  el("urun-onerileri").addEventListener("click", (e) => {
    if (e.target.tagName !== "BUTTON") return;
    el("urun-adi").value = e.target.textContent;
    onerileriCiz();
    urunSecildi();
  });
  el("arama").addEventListener("input", () => { aramaMetni = el("arama").value; listeyiCiz(); });
  el("bos-ekle").addEventListener("click", () => { sayfaGoster("sayfa-ekle"); el("urun-adi").focus(); });
  el("ekle-formu").addEventListener("change", formuGuncelle);
  el("ekle-formu").addEventListener("submit", formuGonder);

  // Giriş ekranı ve hesap butonu
  document.querySelectorAll(".sekme").forEach(s =>
    s.addEventListener("click", () => girisModuSec(s.dataset.mod)));
  el("giris-formu").addEventListener("submit", girisFormuGonderildi);
  el("giris-rumuz").addEventListener("input", girisNotuCiz);
  el("sifremi-unuttum").addEventListener("click", sifremiUnuttumTiklandi);
  girisModuSec("giris");

  // Ayarlar sayfası
  document.querySelectorAll(".tema").forEach(t =>
    t.addEventListener("click", () => {
      ayarKaydet({ tema: t.dataset.tema });
      temayiUygula();
      ayarlariCiz();
    }));
  el("bildirim-anahtari").addEventListener("change", bildirimAnahtariDegisti);
  document.querySelectorAll('input[name="esik"]').forEach(k =>
    k.addEventListener("change", () => {
      ayarKaydet({ esikler: [...document.querySelectorAll('input[name="esik"]:checked')].map(x => Number(x.value)) });
      bildirimPlaniniYenile();
    }));
  el("bildirim-dene").addEventListener("click", denemeBildirimi);
  el("cikis-butonu").addEventListener("click", () => {
    if (confirm("Bu cihazdan çıkış yapılsın mı? Ürünlerin bulutta kalır.")) cikisYap();
  });
  ayarlariCiz();

  // Gün değişince kalan günler ve bildirimler güncellensin
  document.addEventListener("visibilitychange", () => { if (!document.hidden) listeyiCiz(); });
  setInterval(listeyiCiz, 60 * 60 * 1000);

  window.addEventListener("online", () => baglantiDurumuGoster("tamam"));
  window.addEventListener("offline", () => baglantiDurumuGoster("tamam"));

  formuGuncelle();
  listeyiCiz();
  hesapBilgisiCiz();

  // Bulut modu: Firebase'e bağlan. Daha önce giriş yapıldıysa kullanıcı otomatik gelir,
  // yapılmadıysa giriş ekranı açılır (girisDurumuDegisti).
  if (BULUT_VAR) {
    bulutuBaslat(girisDurumuDegisti)
      .catch((e) => {
        console.log("Firebase başlatılamadı:", e);
        alert("Buluta bağlanılamadı: " + e.message);
      });
  }

  // "Uygulamayı kur" butonu (Windows / Mac / Android'de Chrome ve Edge destekler)
  let kurulumIstegi = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();               // tarayıcının kendi bildirimini beklet
    kurulumIstegi = e;
    el("kur-butonu").classList.remove("gizli");
  });
  el("kur-butonu").addEventListener("click", async () => {
    if (!kurulumIstegi) return;
    kurulumIstegi.prompt();           // kurulum penceresini aç
    await kurulumIstegi.userChoice;
    kurulumIstegi = null;
    el("kur-butonu").classList.add("gizli");
  });
  window.addEventListener("appinstalled", () => el("kur-butonu").classList.add("gizli"));

  // Uygulamayı telefona / bilgisayara kurulabilir yap (PWA)
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

baslat();
