// =============================================================
// AKILLI KİLER – AYARLAR (tema + bildirim tercihleri)
// =============================================================
// Ayarlar bu cihazda (localStorage) tutulur: telefonda koyu, bilgisayarda açık tema
// kullanılabilir. Bu dosya <head> içinde, sayfa çizilmeden önce çalışır.
// =============================================================

const ANAHTAR_AYARLAR = "akilliKiler_ayarlar";

const VARSAYILAN_AYARLAR = {
  tema: "sistem",              // "acik", "koyu" veya "sistem" (cihazla aynı)
  bildirim: false,             // son tarih bildirimleri açık mı?
  esikler: [30, 5, 3, 1, 0],   // kaç gün kala haber verilsin
};

function ayarlariOku() {
  try {
    return { ...VARSAYILAN_AYARLAR, ...JSON.parse(localStorage.getItem(ANAHTAR_AYARLAR)) };
  } catch (e) {
    return { ...VARSAYILAN_AYARLAR };
  }
}

let ayarlar = ayarlariOku();

function ayarKaydet(degisen) {
  ayarlar = { ...ayarlar, ...degisen };
  try {
    localStorage.setItem(ANAHTAR_AYARLAR, JSON.stringify(ayarlar));
  } catch (e) {
    console.log("Ayar kaydedilemedi:", e);
  }
}

const koyuTercih = window.matchMedia("(prefers-color-scheme: dark)");

function temayiUygula() {
  const koyu = ayarlar.tema === "koyu" || (ayarlar.tema === "sistem" && koyuTercih.matches);
  document.documentElement.dataset.tema = koyu ? "koyu" : "acik";
  // Telefonun üst çubuğu da temaya uysun
  document.querySelector('meta[name="theme-color"]').content = koyu ? "#131a16" : "#eaf0ea";
}

koyuTercih.addEventListener("change", temayiUygula);   // cihaz teması değişirse
temayiUygula();
