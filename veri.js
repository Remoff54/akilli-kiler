// =============================================================
// AKILLI KİLER – VERİ KATMANI (Sürüm 0.6)
// =============================================================
// Uygulama iki modda çalışabilir:
//
//  1) BULUT MODU (Firebase ayarları girildiyse):
//     Kullanıcı E-POSTA (ya da RUMUZ) + ŞİFRE ile giriş yapar.
//     Aynı rumuzla giren her cihaz (telefon, bilgisayar, tablet) aynı listeyi
//     ANLIK olarak görür ve kaldığı yerden devam eder.
//     Bir kez giriş yapınca cihaz hatırlar; her açılışta şifre sorulmaz.
//     İnternet yokken de çalışır, bağlantı gelince değişiklikleri gönderir.
//
//  2) YEREL MOD (Firebase ayarları girilmediyse):
//     Veriler sadece o cihazda (localStorage) tutulur.
//
// Rumuz nasıl çalışıyor?
//   Firebase "e-posta + şifre" girişi kullanıyor. Kullanıcıdan e-posta istememek
//   için rumuz arka planda sahte bir e-postaya çevrilir:
//   "omer_42" -> "omer_42@akillikiler.app"  (bu adrese hiç e-posta gitmez)
//   Firebase aynı e-postayla ikinci hesap açtırmadığı için rumuzlar benzersizdir.
//
// Veri yapısı (Firestore):
//   kullanicilar/{uid}/profil/bilgi      -> rumuz / e-posta, oluşturma tarihi
//   kullanicilar/{uid}/urunler/{urunId}  -> dolaptaki ürünler
//   kullanicilar/{uid}/gecmis/{kayitId}  -> tüketilen / atılan ürünler
//
// app.js bu dosyadaki üç fonksiyonu kullanır:
//   veriUrunEkle(urun), veriUrunGuncelle(id, alanlar), veriUrunKaldir(id, gecmisKaydi)
// =============================================================

const ANAHTAR_URUNLER = "akilliKiler_urunler";
const ANAHTAR_GECMIS = "akilliKiler_gecmis";
const RUMUZ_ALAN_ADI = "akillikiler.app";

function oku(anahtar, varsayilan = []) {
  try {
    const v = JSON.parse(localStorage.getItem(anahtar));
    return v ?? varsayilan;
  } catch (e) {
    return varsayilan;
  }
}

function kaydet(anahtar, veri) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(veri));
  } catch (e) {
    console.log("Kaydedilemedi:", e);
  }
}

// Firebase ayarları doldurulmuş mu?
const BULUT_VAR =
  typeof firebase !== "undefined" &&
  typeof FIREBASE_AYAR !== "undefined" &&
  FIREBASE_AYAR.apiKey &&
  !FIREBASE_AYAR.apiKey.startsWith("BURAYA");

// Yerel moddaki veriler (bulut modunda giriş yapılana kadar boş gösterilir)
let yerelDolap = oku(ANAHTAR_URUNLER);
let yerelGecmis = oku(ANAHTAR_GECMIS);

let dolap = BULUT_VAR ? [] : yerelDolap;     // dolaptaki ürünler
let gecmis = BULUT_VAR ? [] : yerelGecmis;   // tüketilen / atılan ürünler (araştırma verisi!)

let db = null;              // Firestore veritabanı
let kullanici = null;       // giriş yapan kullanıcı (Firebase)
let rumuz = null;           // ekranda gösterilen rumuz
let dinleyiciler = [];      // anlık dinlemeleri kapatmak için


// ------------------ RUMUZ ------------------
// Türkçe harfler e-posta adresinde kullanılamadığı için çevrilir: "Ömer" -> "omer"
const TR_HARF = { ı: "i", İ: "i", ş: "s", Ş: "s", ğ: "g", Ğ: "g", ü: "u", Ü: "u", ö: "o", Ö: "o", ç: "c", Ç: "c" };

function rumuzDuzenle(metin) {
  return metin
    .trim()
    .replace(/[ıİşŞğĞüÜöÖçÇ]/g, (h) => TR_HARF[h])
    .toLowerCase();
}

function rumuzKontrol(r) {
  if (r.length < 3 || r.length > 20) return "Rumuz 3–20 karakter olmalı.";
  if (!/^[a-z0-9_.-]+$/.test(r)) return "Rumuzda sadece harf, rakam, nokta, - ve _ kullanılabilir (boşluk olmaz).";
  return null;
}

function rumuzdanEposta(r) {
  return `${r}@${RUMUZ_ALAN_ADI}`;
}

// Ekranda gösterilecek ad: rumuz hesabında rumuz, e-posta hesabında e-postanın kendisi
function epostadanRumuz(eposta) {
  if (!eposta) return "";
  return eposta.endsWith("@" + RUMUZ_ALAN_ADI) ? eposta.split("@")[0] : eposta;
}

// Giriş kutusuna yazılanı çöz: içinde @ varsa gerçek e-posta, yoksa rumuz
function kimlikCoz(girilen) {
  const metin = girilen.trim();
  if (metin.includes("@")) {
    const eposta = metin.toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta)) throw new Error("E-posta adresi geçersiz.");
    return { eposta, gorunen: eposta, gercekEposta: true };
  }
  const r = rumuzDuzenle(metin);
  const hata = rumuzKontrol(r);
  if (hata) throw new Error(hata);
  return { eposta: rumuzdanEposta(r), gorunen: r, gercekEposta: false };
}

// Firebase hata kodlarını Türkçe mesaja çevir
function girisHatasi(e) {
  const mesajlar = {
    "auth/invalid-credential": "E-posta/rumuz veya şifre yanlış.",
    "auth/wrong-password": "E-posta/rumuz veya şifre yanlış.",
    "auth/user-not-found": "Böyle bir hesap yok. Önce “Hesap oluştur” de.",
    "auth/invalid-email": "E-posta veya rumuz geçersiz.",
    "auth/email-already-in-use": "Bu e-posta veya rumuz zaten kullanılıyor.",
    "auth/weak-password": "Şifre en az 6 karakter olmalı.",
    "auth/too-many-requests": "Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.",
    "auth/network-request-failed": "İnternet bağlantısı yok. Giriş için internet gerekli.",
    "auth/operation-not-allowed": "Firebase'de E-posta/Şifre girişi açılmamış (BENIOKU.md, 3. adım).",
    "auth/unauthorized-domain": "Bu site adresi Firebase'de izinli değil (BENIOKU.md, 6. adım).",
  };
  return mesajlar[e.code] || "Bir hata oluştu: " + e.message;
}

function kullaniciYolu() {
  return db.collection("kullanicilar").doc(kullanici.uid);
}


// ------------------ BULUTU BAŞLATMA ------------------

async function bulutuBaslat(girisDegisti) {
  firebase.initializeApp(FIREBASE_AYAR);
  db = firebase.firestore();

  // İnternetsiz çalışabilmek için verileri cihazda önbelleğe al
  try {
    await db.enablePersistence({ synchronizeTabs: true });
  } catch (e) {
    console.log("Çevrimdışı önbellek açılamadı:", e.code);
  }

  // Giriş durumu her değiştiğinde (açılış, giriş, çıkış) çalışır.
  // Firebase girişi cihazda hatırlar: uygulama tekrar açıldığında kullanıcı otomatik gelir.
  firebase.auth().onAuthStateChanged((k) => {
    kullanici = k;
    rumuz = k ? epostadanRumuz(k.email) : null;
    if (k) dinlemeyeBasla();
    else dinlemeyiDurdur();
    girisDegisti(k);
  });
}


// ------------------ GİRİŞ / HESAP OLUŞTURMA / ÇIKIŞ ------------------

async function hesapOlustur(girilen, sifre) {
  const k = kimlikCoz(girilen);
  if (sifre.length < 6) throw new Error("Şifre en az 6 karakter olmalı.");

  let sonuc;
  try {
    sonuc = await firebase.auth().createUserWithEmailAndPassword(k.eposta, sifre);
  } catch (e) {
    throw new Error(girisHatasi(e));
  }

  const yol = db.collection("kullanicilar").doc(sonuc.user.uid);
  const toplu = db.batch();
  toplu.set(yol.collection("profil").doc("bilgi"), {
    rumuz: k.gercekEposta ? null : k.gorunen,
    eposta: k.gercekEposta ? k.eposta : null,
    olusturma: new Date().toISOString(),
  });

  // Bu cihazda daha önce yerel modda eklenmiş ürünler varsa yeni hesaba taşı
  yerelDolap.forEach((u) => toplu.set(yol.collection("urunler").doc(u.id), u));
  yerelGecmis.forEach((g, i) => toplu.set(yol.collection("gecmis").doc(g.id || "eski" + i), g));
  await toplu.commit();

  if (yerelDolap.length || yerelGecmis.length) {
    kaydet(ANAHTAR_URUNLER, []);
    kaydet(ANAHTAR_GECMIS, []);
    yerelDolap = [];
    yerelGecmis = [];
  }
  return k.gorunen;
}

async function girisYap(girilen, sifre) {
  const k = kimlikCoz(girilen);
  try {
    await firebase.auth().signInWithEmailAndPassword(k.eposta, sifre);
  } catch (e) {
    throw new Error(girisHatasi(e));
  }
  return k.gorunen;
}

// Şifremi unuttum: sadece e-postayla açılan hesaplarda çalışır
async function sifreSifirla(girilen) {
  if (!girilen.trim()) throw new Error("Önce hesabını açtığın e-posta adresini yaz.");
  const k = kimlikCoz(girilen);
  if (!k.gercekEposta) throw new Error("Rumuzla açılan hesapların şifresi sıfırlanamaz.");
  firebase.auth().languageCode = "tr";   // e-posta Türkçe gelsin
  try {
    await firebase.auth().sendPasswordResetEmail(k.eposta);
  } catch (e) {
    throw new Error(girisHatasi(e));
  }
  return k.eposta;
}

async function cikisYap() {
  dinlemeyiDurdur();
  await firebase.auth().signOut();
  // Ortak kullanılan cihazda önceki kullanıcının verisi kalmasın
  try {
    await db.terminate();
    await db.clearPersistence();
  } catch (e) {
    console.log("Önbellek temizlenemedi:", e);
  }
  location.reload();
}


// ------------------ ANLIK DİNLEME ------------------

function dinlemeyeBasla() {
  dinlemeyiDurdur();

  dinleyiciler.push(
    kullaniciYolu().collection("urunler").onSnapshot(
      (snap) => {
        dolap = snap.docs.map((d) => d.data());
        listeyiCiz();
        baglantiDurumuGoster(snap.metadata.hasPendingWrites ? "bekliyor" : "tamam");
      },
      (hata) => baglantiDurumuGoster("hata", hata)
    )
  );

  dinleyiciler.push(
    kullaniciYolu().collection("gecmis").onSnapshot((snap) => {
      gecmis = snap.docs.map((d) => d.data());
      istatistikCiz();
    })
  );
}

function dinlemeyiDurdur() {
  dinleyiciler.forEach((kapat) => kapat());
  dinleyiciler = [];
  dolap = [];
  gecmis = [];
}


// ------------------ ÜRÜN İŞLEMLERİ (iki mod için ortak) ------------------

function bulutta() {
  return BULUT_VAR && kullanici;
}

function veriUrunEkle(urun) {
  if (bulutta()) {
    // Liste, onSnapshot sayesinde kendiliğinden güncellenir
    kullaniciYolu().collection("urunler").doc(urun.id).set(urun);
  } else {
    dolap.push(urun);
    kaydet(ANAHTAR_URUNLER, dolap);
    listeyiCiz();
  }
}

function veriUrunGuncelle(id, alanlar) {
  if (bulutta()) {
    kullaniciYolu().collection("urunler").doc(id).update(alanlar);
  } else {
    const urun = dolap.find((u) => u.id === id);
    if (urun) Object.assign(urun, alanlar);
    kaydet(ANAHTAR_URUNLER, dolap);
    listeyiCiz();
  }
}

function veriUrunKaldir(id, gecmisKaydi) {
  gecmisKaydi.id = id;
  if (bulutta()) {
    // Geçmişe ekleme ve dolaptan silme birlikte (ya ikisi de olur ya hiçbiri)
    const toplu = db.batch();
    toplu.set(kullaniciYolu().collection("gecmis").doc(id), gecmisKaydi);
    toplu.delete(kullaniciYolu().collection("urunler").doc(id));
    toplu.commit();
  } else {
    gecmis.push(gecmisKaydi);
    kaydet(ANAHTAR_GECMIS, gecmis);
    dolap = dolap.filter((u) => u.id !== id);
    kaydet(ANAHTAR_URUNLER, dolap);
    listeyiCiz();
  }
}

// "Geri al": yanlışlıkla tüketildi/atıldı denen ürünü dolaba koy, geçmiş kaydını sil
function veriKaldirmayiGeriAl(urun) {
  if (bulutta()) {
    const toplu = db.batch();
    toplu.set(kullaniciYolu().collection("urunler").doc(urun.id), urun);
    toplu.delete(kullaniciYolu().collection("gecmis").doc(urun.id));
    toplu.commit();
  } else {
    gecmis = gecmis.filter((g) => g.id !== urun.id);
    kaydet(ANAHTAR_GECMIS, gecmis);
    dolap.push(urun);
    kaydet(ANAHTAR_URUNLER, dolap);
    listeyiCiz();
  }
}
