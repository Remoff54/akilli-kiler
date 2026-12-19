// =============================================================
// AKILLI KİLER – ÜRÜN VERİTABANI (TASLAK SÜRÜM 0.1)
// =============================================================
// Her ürün için:
//   ad          : Ürünün adı
//   tur         : "taze"   -> SKT yok, süre tahmin edilir (meyve, sebze, ekmek...)
//                 "paketli"-> Üzerinde SKT var, kullanıcı girer
//   kategori    : Meyve, Sebze, Süt Ürünü, Et, Sos, Kuru Gıda...
//   oneri       : Önerilen saklama yeri -> "buzdolabi" veya "kiler"
//   buzdolabi   : Buzdolabında (+4°C) yaklaşık kaç gün dayanır (taze ürünler için)
//   oda         : Oda sıcaklığında / kilerde yaklaşık kaç gün dayanır (taze ürünler için)
//   acildiktan  : Açıldıktan / kesildikten sonra buzdolabında kaç gün (null = sınır yok / bilinmiyor)
//   not         : Kullanıcıya gösterilecek saklama ipucu
//   kaynak      : Bilginin kaynağı
//
// ⚠️ ÖNEMLİ: Bu sayılar BAŞLANGIÇ TASLAĞIDIR. Rapora koymadan önce her satırı
// FoodKeeper (foodsafety.gov/keep-food-safe/foodkeeper-app), üniversite yayınları
// ve ürün etiketleriyle kontrol et. Kontrol ettiğin satırın "kaynak" alanını güncelle.
// Değer bulunamadıysa null bırak (uygulama bunu "bilinmiyor" olarak ele alır).
// =============================================================

const URUNLER = [
  // ---------------- MEYVELER ----------------
  { ad: "Elma", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 30, oda: 21, acildiktan: 1,
    not: "Etilen gazı salar, diğer meyve-sebzelerden ayrı tut.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Armut", tur: "taze", kategori: "Meyve", oneri: "kiler", buzdolabi: 4, oda: 4, acildiktan: 1,
    not: "Olgunlaşana kadar dışarıda, olgunlaşınca buzdolabında tut.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Muz", tur: "taze", kategori: "Meyve", oneri: "kiler", buzdolabi: 3, oda: 4, acildiktan: null,
    not: "Soğukta kabuğu kararır (soğuk hasarı). Etilen salar, diğer meyvelerden ayrı tut.", kaynak: "FoodKeeper / MSU – doğrula" },
  { ad: "Portakal", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 21, oda: 10, acildiktan: 1,
    not: "Buzdolabında daha uzun dayanır.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Mandalina", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 14, oda: 7, acildiktan: 1,
    not: "Buzdolabında daha uzun dayanır.", kaynak: "Taslak – doğrula" },
  { ad: "Limon", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 21, oda: 7, acildiktan: 3,
    not: "Kesilen limonu ağzı kapalı kapta buzdolabında sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Çilek", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 3, oda: 1, acildiktan: null,
    not: "Yıkamadan sakla, yemeden hemen önce yıka.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Üzüm", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 7, oda: 2, acildiktan: null,
    not: "Yıkamadan sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Kiraz", tur: "taze", kategori: "Meyve", oneri: "buzdolabi", buzdolabi: 4, oda: 1, acildiktan: null,
    not: "Yıkamadan sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Şeftali", tur: "taze", kategori: "Meyve", oneri: "kiler", buzdolabi: 4, oda: 3, acildiktan: 1,
    not: "Olgunlaşana kadar dışarıda, olgunlaşınca buzdolabında tut.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Kavun", tur: "taze", kategori: "Meyve", oneri: "kiler", buzdolabi: 10, oda: 7, acildiktan: 3,
    not: "Kesildikten sonra streç filmle buzdolabına koy.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Karpuz", tur: "taze", kategori: "Meyve", oneri: "kiler", buzdolabi: 14, oda: 7, acildiktan: 3,
    not: "Kesildikten sonra streç filmle buzdolabına koy.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Avokado", tur: "taze", kategori: "Meyve", oneri: "kiler", buzdolabi: 4, oda: 4, acildiktan: 1,
    not: "Olgunlaşana kadar dışarıda tut.", kaynak: "FoodKeeper – doğrula" },

  // ---------------- SEBZELER ----------------
  { ad: "Domates", tur: "taze", kategori: "Sebze", oneri: "kiler", buzdolabi: 7, oda: 5, acildiktan: 3,
    not: "Olgunlaşana kadar dışarıda tut, olgunlaşınca buzdolabına al. Soğukta tadı bozulur. Etilen salar.", kaynak: "FoodKeeper / UConn – doğrula" },
  { ad: "Salatalık", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 2, acildiktan: 2,
    not: "Sebzelikte sakla. Elma ve domatesten uzak tut.", kaynak: "FoodKeeper (4–6 gün) – doğrula" },
  { ad: "Biber", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 7, oda: 2, acildiktan: 3,
    not: "Sebzelikte sakla.", kaynak: "Taslak – doğrula" },
  { ad: "Patlıcan", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 2, acildiktan: null,
    not: "Soğuğa hassastır, sebzeliğin en sıcak bölümünde tut.", kaynak: "FoodKeeper (4–7 gün) – doğrula" },
  { ad: "Kabak", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 7, oda: 2, acildiktan: 2,
    not: "Sebzelikte sakla.", kaynak: "FoodKeeper (1 hafta) – doğrula" },
  { ad: "Marul", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 1, acildiktan: null,
    not: "Nemli kâğıt havluya sarıp sebzelikte sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Ispanak", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 1, acildiktan: null,
    not: "Yıkamadan sakla.", kaynak: "FoodKeeper (3–7 gün) – doğrula" },
  { ad: "Maydanoz", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 7, oda: 2, acildiktan: null,
    not: "Saplarını bir bardak suya koyarak buzdolabında tutabilirsin.", kaynak: "Taslak – doğrula" },
  { ad: "Havuç", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 21, oda: 5, acildiktan: null,
    not: "Yeşil yapraklarını kopararak sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Brokoli", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 4, oda: 1, acildiktan: null,
    not: "Yıkamadan sebzelikte sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Karnabahar", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 1, acildiktan: null,
    not: "Yıkamadan sebzelikte sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Lahana", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 14, oda: 3, acildiktan: 3,
    not: "Kesilen yüzeyi streç filmle kapat.", kaynak: "Taslak – doğrula" },
  { ad: "Mantar", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 1, acildiktan: null,
    not: "Kâğıt poşette sakla, plastik poşet terletir.", kaynak: "FoodKeeper (3–7 gün) – doğrula" },
  { ad: "Kereviz", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 10, oda: 2, acildiktan: null,
    not: "Sebzelikte sakla.", kaynak: "FoodKeeper (1–2 hafta) – doğrula" },
  { ad: "Taze fasulye", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 5, oda: 1, acildiktan: null,
    not: "Yıkamadan sebzelikte sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Pırasa", tur: "taze", kategori: "Sebze", oneri: "buzdolabi", buzdolabi: 10, oda: 2, acildiktan: null,
    not: "Sebzelikte sakla.", kaynak: "FoodKeeper (1–2 hafta) – doğrula" },
  { ad: "Patates", tur: "taze", kategori: "Sebze", oneri: "kiler", buzdolabi: null, oda: 14, acildiktan: null,
    not: "Serin, karanlık yerde sakla. Buzdolabına koyma. Soğanla yan yana koyma.", kaynak: "UConn – doğrula" },
  { ad: "Kuru soğan", tur: "taze", kategori: "Sebze", oneri: "kiler", buzdolabi: 60, oda: 30, acildiktan: 7,
    not: "Serin, kuru, havadar yerde sakla. Patatesle yan yana koyma.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Sarımsak", tur: "taze", kategori: "Sebze", oneri: "kiler", buzdolabi: null, oda: 60, acildiktan: null,
    not: "Serin, kuru, havadar yerde sakla.", kaynak: "Taslak – doğrula" },

  // ---------------- EKMEK ----------------
  { ad: "Ekmek", tur: "taze", kategori: "Unlu Mamul", oneri: "kiler", buzdolabi: null, oda: 3, acildiktan: null,
    not: "Buzdolabında daha çabuk bayatlar. Fazlasını dilimleyip dondurucuya koyabilirsin.", kaynak: "Taslak – doğrula" },

  // ---------------- SÜT ÜRÜNLERİ (paketli: SKT girilir) ----------------
  { ad: "Süt (UHT, kutu)", tur: "paketli", kategori: "Süt Ürünü", oneri: "kiler", acildiktan: 3,
    not: "Açılmadan oda sıcaklığında durabilir. Açıldıktan sonra buzdolabına koy.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Süt (pastörize, günlük)", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 2,
    not: "Her zaman buzdolabında sakla.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Yoğurt", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 3,
    not: "Kapağını kapalı tut.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Ayran", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 1,
    not: "Açıldıktan sonra hemen tüket.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Beyaz peynir", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 7,
    not: "Salamura suyunun içinde, kapalı kapta sakla.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Kaşar peyniri", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 14,
    not: "Streç filme sarılı sakla.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Tereyağı", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 30,
    not: "Kokulu yiyeceklerden uzak tut.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Krema", tur: "paketli", kategori: "Süt Ürünü", oneri: "buzdolabi", acildiktan: 4,
    not: "Açıldıktan sonra kısa sürede tüket.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Yumurta", tur: "paketli", kategori: "Yumurta", oneri: "buzdolabi", acildiktan: null,
    not: "Kapı rafında değil, buzdolabının iç rafında sakla.", kaynak: "FoodKeeper – doğrula" },

  // ---------------- ET / ŞARKÜTERİ ----------------
  { ad: "Tavuk (çiğ)", tur: "paketli", kategori: "Et", oneri: "buzdolabi", acildiktan: 1,
    not: "En alt rafta sakla, diğer yiyeceklere sızmasın.", kaynak: "FoodKeeper (1–2 gün) – doğrula" },
  { ad: "Kıyma", tur: "paketli", kategori: "Et", oneri: "buzdolabi", acildiktan: 1,
    not: "En alt rafta sakla. Hemen kullanmayacaksan dondur.", kaynak: "FoodKeeper (1–2 gün) – doğrula" },
  { ad: "Sucuk", tur: "paketli", kategori: "Şarküteri", oneri: "buzdolabi", acildiktan: 7,
    not: "Açılan ucunu streç filmle kapat.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Salam / Sosis", tur: "paketli", kategori: "Şarküteri", oneri: "buzdolabi", acildiktan: 5,
    not: "Ağzı kapalı kapta sakla.", kaynak: "FoodKeeper (3–5 gün) – doğrula" },

  // ---------------- SOSLAR / KAVANOZLAR ----------------
  { ad: "Ketçap", tur: "paketli", kategori: "Sos", oneri: "kiler", acildiktan: 180,
    not: "Açıldıktan sonra buzdolabına koy.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Mayonez", tur: "paketli", kategori: "Sos", oneri: "kiler", acildiktan: 60,
    not: "Açıldıktan sonra buzdolabına koy.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Hardal", tur: "paketli", kategori: "Sos", oneri: "kiler", acildiktan: 365,
    not: "Açıldıktan sonra buzdolabına koy.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Salça", tur: "paketli", kategori: "Sos", oneri: "kiler", acildiktan: 14,
    not: "Açıldıktan sonra üstüne biraz yağ dökerek buzdolabında sakla.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Reçel", tur: "paketli", kategori: "Kahvaltılık", oneri: "kiler", acildiktan: 180,
    not: "Açıldıktan sonra buzdolabına koy, temiz kaşık kullan.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Zeytin", tur: "paketli", kategori: "Kahvaltılık", oneri: "kiler", acildiktan: 21,
    not: "Açıldıktan sonra kendi suyunda veya yağında, buzdolabında sakla.", kaynak: "Ürün etiketi – doğrula" },
  { ad: "Bal", tur: "paketli", kategori: "Kahvaltılık", oneri: "kiler", acildiktan: null,
    not: "Buzdolabına koyma, kristalleşir.", kaynak: "Taslak – doğrula" },

  // ---------------- KONSERVE / İÇECEK ----------------
  { ad: "Konserve sebze", tur: "paketli", kategori: "Konserve", oneri: "kiler", acildiktan: 3,
    not: "Açıldıktan sonra cam veya plastik kaba aktarıp buzdolabına koy.", kaynak: "FoodKeeper (3–4 gün) – doğrula" },
  { ad: "Ton balığı konservesi", tur: "paketli", kategori: "Konserve", oneri: "kiler", acildiktan: 3,
    not: "Açıldıktan sonra kaba aktarıp buzdolabına koy.", kaynak: "FoodKeeper (3–4 gün) – doğrula" },
  { ad: "Meyve suyu (kutu)", tur: "paketli", kategori: "İçecek", oneri: "kiler", acildiktan: 7,
    not: "Açıldıktan sonra buzdolabına koy.", kaynak: "FoodKeeper – doğrula" },

  // ---------------- KURU GIDA ----------------
  { ad: "Makarna", tur: "paketli", kategori: "Kuru Gıda", oneri: "kiler", acildiktan: null,
    not: "Açıldıktan sonra hava almayan kapta sakla.", kaynak: "Taslak – doğrula" },
  { ad: "Pirinç", tur: "paketli", kategori: "Kuru Gıda", oneri: "kiler", acildiktan: null,
    not: "Açıldıktan sonra hava almayan kapta sakla.", kaynak: "Taslak – doğrula" },
  { ad: "Un", tur: "paketli", kategori: "Kuru Gıda", oneri: "kiler", acildiktan: 180,
    not: "Hava almayan kapta, serin yerde sakla.", kaynak: "FoodKeeper – doğrula" },
  { ad: "Bulgur", tur: "paketli", kategori: "Kuru Gıda", oneri: "kiler", acildiktan: null,
    not: "Açıldıktan sonra hava almayan kapta sakla.", kaynak: "Taslak – doğrula" },
  { ad: "Mercimek", tur: "paketli", kategori: "Kuru Gıda", oneri: "kiler", acildiktan: null,
    not: "Açıldıktan sonra hava almayan kapta sakla.", kaynak: "Taslak – doğrula" },
];

// Olgunluk çarpanları (sadece taze ürünler için).
// ⚠️ Bunlar MODEL PARAMETRELERİDİR. Tahmin doğrulama deneyinin sonuçlarına göre
// ayarlanacak. Bu, projenin araştırma kısmının bir parçası!
const OLGUNLUK_CARPANI = {
  ham: 1.5,       // Ham alınan ürün daha uzun dayanır
  olgun: 1.0,     // Tablodaki süre olgun ürün içindir
  cokOlgun: 0.5,  // Çok olgun ürün daha çabuk bozulur
};
