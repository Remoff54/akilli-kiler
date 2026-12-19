// =============================================================
// AKILLI KİLER – UYGULAMA MANTIĞI (Sürüm 0.4)
// =============================================================
// Veriler veri.js üzerinden kaydedilir: Firebase ayarlıysa bulutta (aynı rumuzla
// giren tüm cihazlar aynı listeyi görür), değilse sadece bu cihazda.
// =============================================================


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

function durumSinifi(kalan) {
  if (kalan === null) return "";
  if (kalan < 0) return "gecti";
  if (kalan <= 3) return "kritik";
  if (kalan <= 7) return "yakin";
  if (kalan <= 30) return "dikkat";
  return "";
}

function kalanYazisi(kalan) {
  if (kalan === null) return "Tarih yok";
  if (kalan < 0) return `${-kalan} gün geçti`;
  if (kalan === 0) return "Bugün son gün!";
  if (kalan === 1) return "Yarın son gün";
  return `${kalan} gün kaldı`;
}

function listeyiCiz() {
  const liste = document.getElementById("urun-listesi");
  liste.innerHTML = "";

  // Filtrele ve kalan güne göre sırala (en acil en üstte)
  const gosterilecek = dolap
    .filter(u => aktifFiltre === "hepsi" || u.yer === aktifFiltre)
    .sort((a, b) => {
      const ka = kalanGun(a), kb = kalanGun(b);
      return (ka ?? 99999) - (kb ?? 99999);
    });

  document.getElementById("bos-mesaj").style.display = gosterilecek.length ? "none" : "block";

  for (const urun of gosterilecek) {
    const son = sonTarihHesapla(urun);
    const kalan = kalanGun(urun);

    const li = document.createElement("li");
    li.className = "urun " + durumSinifi(kalan);

    const yerIkon = urun.yer === "buzdolabi" ? "🧊 Buzdolabı" : "🏠 Kiler";
    const detaylar = [yerIkon];
    if (urun.miktar) detaylar.push(urun.miktar);
    if (son) detaylar.push(`${son.neden}: ${guzelTarih(son.tarih)}`);
    if (urun.acildi) detaylar.push("📂 Açık");

    li.innerHTML = `
      <div class="urun-ust">
        <span class="urun-adi"></span>
        <span class="kalan">${kalanYazisi(kalan)}</span>
      </div>
      <div class="urun-detay">${detaylar.join(" · ")}</div>
      <div class="urun-butonlar">
        ${urun.acildi ? "" : `<button class="btn-ac">📂 ${urun.tur === "taze" ? "Kestim" : "Açtım"}</button>`}
        <button class="btn-tukettim">✅ Tükettim</button>
        <button class="btn-attim">🗑️ Attım</button>
      </div>`;
    li.querySelector(".urun-adi").textContent = urun.ad; // güvenli yazdırma

    const acButonu = li.querySelector(".btn-ac");
    if (acButonu) acButonu.onclick = () => urunuAc(urun.id);
    li.querySelector(".btn-tukettim").onclick = () => urunuKaldir(urun.id, "tuketildi");
    li.querySelector(".btn-attim").onclick = () => urunuKaldir(urun.id, "atildi");

    liste.appendChild(li);
  }

  istatistikCiz();
}

// Bu ayki tüketilen / atılan ürün sayısı -> H1 hipotezi için veri
function istatistikCiz() {
  const buAy = tarihYaz(bugun()).slice(0, 7); // "2026-11"
  const ayinKayitlari = gecmis.filter(k => k.tarih.startsWith(buAy));
  const tuketilen = ayinKayitlari.filter(k => k.sonuc === "tuketildi").length;
  const atilan = ayinKayitlari.filter(k => k.sonuc === "atildi").length;
  document.getElementById("istatistik").textContent =
    `Dolapta ${dolap.length} ürün · Bu ay ✅ ${tuketilen} tüketildi · 🗑️ ${atilan} atıldı`;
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
  if (gun == null) {
    const cevap = prompt("Açıldıktan sonra kaç gün içinde tüketilmeli? (Etikette yazıyorsa onu gir)");
    if (cevap === null) return;            // vazgeçti
    gun = parseInt(cevap, 10);
    if (isNaN(gun)) gun = null;
  }

  veriUrunGuncelle(id, {
    acildi: true,
    acilis: tarihYaz(bugun()),
    acildiktanGun: gun,
  });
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
}


// ------------------ 7) EKLEME FORMU ------------------

const el = (id) => document.getElementById(id);

function seciliDeger(ad) {
  const s = document.querySelector(`input[name="${ad}"]:checked`);
  return s ? s.value : null;
}

// Otomatik tamamlama listesini doldur
function onerileriDoldur() {
  const dl = el("urun-onerileri");
  dl.innerHTML = URUNLER.map(u => `<option value="${u.ad}">`).join("");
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
    const oneriYazi = veri.oneri === "buzdolabi" ? "🧊 Buzdolabı" : "🏠 Kiler";
    let sureYazi = "";
    if (taze) {
      const b = veri.buzdolabi != null ? `buzdolabında ~${veri.buzdolabi} gün` : "buzdolabı önerilmez";
      const o = veri.oda != null ? `dışarıda ~${veri.oda} gün` : "dışarıda önerilmez";
      sureYazi = `<br>⏱️ ${b}, ${o}`;
    } else if (veri.acildiktan != null) {
      sureYazi = `<br>📂 Açıldıktan sonra ~${veri.acildiktan} gün`;
    }
    kutu.innerHTML = `<b>${veri.kategori}</b> · Önerilen yer: ${oneriYazi}${sureYazi}<br>💡 ${veri.not}`;
    kutu.classList.remove("gizli");
  } else {
    kutu.classList.add("gizli");
  }

  // Yanlış yer uyarısı
  const uyari = el("yer-uyarisi");
  if (veri && yer && yer !== veri.oneri) {
    const nereye = veri.oneri === "buzdolabi" ? "buzdolabında" : "kilerde (oda sıcaklığında)";
    uyari.innerHTML = `⚠️ ${veri.ad} genellikle <b>${nereye}</b> daha iyi saklanır. ${veri.not}`;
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

  // Canlı tahmin önizlemesi
  const onizleme = formdanUrunOlustur();
  const son = onizleme ? sonTarihHesapla(onizleme) : null;
  el("tahmin-sonucu").textContent = son
    ? `📅 Tahmini son tüketim: ${guzelTarih(son.tarih)} (${kalanYazisi(gunFarki(bugun(), son.tarih))})`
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
  if (!urun) return;

  // Paketli ürünlerde SKT zorunlu (açılmışsa ve süre girildiyse SKT'siz de olur)
  if (urun.tur === "paketli" && !urun.skt && !(urun.acildi && urun.acildiktanGun != null)) {
    alert("Lütfen son kullanma tarihini gir.");
    return;
  }

  veriUrunEkle(urun);

  // Formu sıfırla ve listeye dön
  el("ekle-formu").reset();
  el("acilis-tarihi").value = tarihYaz(bugun());
  formuGuncelle();
  sayfaGoster("sayfa-liste");
}


// ------------------ 8) SAYFA GEÇİŞLERİ ------------------

function sayfaGoster(id) {
  document.querySelectorAll(".sayfa").forEach(s => s.classList.toggle("aktif", s.id === id));
  document.querySelectorAll(".menu").forEach(m => m.classList.toggle("secili", m.dataset.sayfa === id));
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
  el("giris-butonu").textContent = kayit ? "✨ Hesap oluştur" : "🔑 Giriş yap";
  el("giris-aciklama").textContent = kayit
    ? "Kendine bir rumuz ve şifre belirle. Aynı evdeki herkes bu rumuz ve şifreyle girerse aynı dolabı görür."
    : "Rumuzun ve şifrenle gir. Telefondan, bilgisayardan veya tabletten aynı dolabı görürsün.";
  girisMesaji("");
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
  hesapBilgisiCiz();
  listeyiCiz();
}

function hesapBilgisiCiz() {
  const kutu = el("hesap-bilgisi");
  if (BULUT_VAR && rumuz) {
    kutu.innerHTML = `👤 <b></b> <span id="baglanti"></span>`;
    kutu.querySelector("b").textContent = rumuz;   // güvenli yazdırma
    kutu.classList.remove("gizli");
    baglantiDurumuGoster("tamam");
  } else if (!BULUT_VAR) {
    kutu.textContent = "📱 Yerel mod: veriler sadece bu cihazda";
    kutu.classList.remove("gizli");
  } else {
    kutu.classList.add("gizli");
  }
}

function baglantiDurumuGoster(durum, hata) {
  const yer = document.getElementById("baglanti");
  if (!yer) return;
  if (!navigator.onLine) yer.textContent = "· 📴 Çevrimdışı (bağlanınca gönderilecek)";
  else if (durum === "bekliyor") yer.textContent = "· ⏳ Gönderiliyor...";
  else if (durum === "hata") {
    yer.textContent = "· ⚠️ Bağlantı hatası";
    console.log("Firestore hatası:", hata);
  } else yer.textContent = "· ☁️ Senkron";
}

function ayarlarTiklandi() {
  if (!BULUT_VAR) {
    alert("Uygulama yerel modda çalışıyor. Rumuz ve şifreyle giriş için firebase-ayar.js dosyasını doldur (BENIOKU.md'ye bak).");
    return;
  }
  if (!kullanici) {
    girisEkraniGoster(true);
    return;
  }
  const cik = confirm(
    `Rumuz: ${rumuz}\n\nBaşka bir cihazda aynı dolabı görmek için orada bu rumuz ve şifrenle giriş yap.\n\nBu cihazda çıkış yapmak istiyor musun? (Verilerin silinmez, buluta kayıtlı kalır.)`
  );
  if (cik) cikisYap();
}


// ------------------ 10) BAŞLANGIÇ ------------------

function baslat() {
  onerileriDoldur();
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
  el("urun-adi").addEventListener("input", formuGuncelle);
  el("ekle-formu").addEventListener("change", formuGuncelle);
  el("ekle-formu").addEventListener("submit", formuGonder);

  // Giriş ekranı ve hesap butonu
  document.querySelectorAll(".sekme").forEach(s =>
    s.addEventListener("click", () => girisModuSec(s.dataset.mod)));
  el("giris-formu").addEventListener("submit", girisFormuGonderildi);
  el("ayarlar-butonu").addEventListener("click", ayarlarTiklandi);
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
