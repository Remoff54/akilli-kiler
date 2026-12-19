# Akıllı Kiler – Sürüm 0.4

## Dosyalar
| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Ekranların iskeleti (liste sayfası, ekleme formu, alt menü) |
| `style.css` | Renkler, düzen, telefona uygun görünüm |
| `urunler.js` | **Ürün veritabanı** (60 ürün, saklama süreleri). Değerler TASLAK, kaynaktan doğrula! |
| `app.js` | Uygulamanın mantığı: son tarih hesabı, liste, ekleme, açma, tüketme/atma, giriş ekranı |
| `veri.js` | **Veri katmanı**: rumuz + şifre ile giriş, bulut modu (Firebase) veya yerel mod |
| `firebase-ayar.js` | Firebase proje bilgilerin buraya yapıştırılır |
| `firestore.rules` | Bulut veritabanının güvenlik kuralları |
| `manifest.json`, `sw.js`, `icon-*.png` | Uygulamanın telefona "kurulabilmesi" ve internetsiz açılması için |

## Bilgisayarda çalıştırma
1. Klasörü VS Code ile aç.
2. Eklentiler bölümünden **Live Server** eklentisini kur.
3. `index.html` dosyasına sağ tıkla → **Open with Live Server**.
4. Tarayıcıda açılan sayfada F12 → telefon simgesi ile telefon görünümünü deneyebilirsin.

## İnternette yayınlama (GitHub Pages, ücretsiz)
1. https://github.com adresinde hesap aç / giriş yap.
2. Sağ üstte **+ → New repository** → ad: `akilli-kiler` → **Public** seç → **Create repository**.
3. Açılan sayfada **uploading an existing file** bağlantısına tıkla.
4. Bu klasörün **içindeki** tüm dosyaları (klasörün kendisini değil) sürükleyip bırak → **Commit changes**.
5. Depoda **Settings → Pages** → *Source*: **Deploy from a branch** → Branch: `main`, klasör: `/ (root)` → **Save**.
6. 1–2 dakika sonra uygulama şu adreste açılır: `https://KULLANICI-ADIN.github.io/akilli-kiler/`

**Güncelleme yaparken:** değişen dosyaları aynı şekilde tekrar yükle (üzerine yazar). Her güncellemede `sw.js` içindeki `SURUM` değerini artır (`v4` → `v5`), yoksa telefonlar eski sürümü göstermeye devam edebilir.

## Telefona ve bilgisayara kurma
Uygulama tek kodla telefonda, Windows'ta ve Mac'te çalışır (PWA). Geniş ekranda liste solda, ürün ekleme formu sağda görünür.
- **Android (Chrome):** adresi aç → menü (⋮) → **Ana ekrana ekle / Uygulamayı yükle**.
- **iPhone (Safari):** adresi aç → Paylaş (⬆️) → **Ana Ekrana Ekle**.
- **Windows / Mac (Chrome veya Edge):** sağ üstteki **💻 Uygulamayı kur** butonu ya da adres çubuğundaki kurulum simgesi.
- **Mac (Safari, macOS 14+):** **Dosya → Dock'a Ekle**.

## Rumuz + şifre ile giriş (Firebase kurulumu)
`firebase-ayar.js` doldurulmazsa uygulama **yerel modda** çalışır (giriş ekranı çıkmaz, veriler sadece o cihazda). Rumuz/şifre ile giriş ve cihazlar arası senkron için bir kez şu kurulumu yap (ücretsiz Spark planı yeterli):

1. **Proje oluştur:** https://console.firebase.google.com → **Proje ekle** → ad: `akilli-kiler` → Google Analytics'i kapatabilirsin → Oluştur.
2. **Web uygulaması ekle:** Proje ana sayfasında **`</>`** (Web) simgesi → takma ad: `akilli-kiler-web` → Kaydet. Çıkan `firebaseConfig = { ... }` içindeki değerleri `firebase-ayar.js` dosyasındaki `BURAYA...` yazan yerlere kopyala.
3. **E-posta/Şifre girişini aç:** Sol menü **Build → Authentication → Başlayın → Sign-in method → Email/Password (E-posta/Şifre)** → ilk anahtarı **Etkinleştir** → Kaydet. (İkinci seçenek "e-posta bağlantısı" kapalı kalsın.)
4. **Veritabanını oluştur:** **Build → Firestore Database → Veritabanı oluştur** → konum olarak Avrupa'daki bir bölgeyi seç (örn. `eur3`) → **üretim modunda başlat**.
5. **Güvenlik kurallarını yükle:** Firestore → **Kurallar (Rules)** → içindekileri sil, `firestore.rules` dosyasının içeriğini yapıştır → **Yayınla**.
6. **GitHub adresini izinli yap:** Authentication → **Settings → Yetkili alan adları (Authorized domains)** → **Alan adı ekle** → `KULLANICI-ADIN.github.io`.
7. Doldurduğun `firebase-ayar.js` dosyasını GitHub'a yükle (`sw.js` sürümünü de artır).

**Kullanımı:**
- Uygulamayı ilk açışta **Hesap oluştur** → bir rumuz (örn. `omer_42`) ve en az 6 karakterli şifre belirle.
- Başka bir cihazda (telefon, okul bilgisayarı, tablet) adresi aç → **Giriş yap** → aynı rumuz ve şifre. Dolabın kaldığı yerden gelir.
- Cihaz girişi hatırlar; uygulama her açıldığında şifre sorulmaz.
- Aynı evdeki herkes aynı rumuz ve şifreyle girerse hepsi aynı dolabı görür; biri ürün eklediğinde diğerlerinde **anında** görünür.
- Rumuzu görmek veya çıkış yapmak için sağ üstteki **👤** butonu. Çıkış yapınca veriler silinmez, bulutta kalır.
- Başlıktaki durum: ☁️ Senkron · ⏳ Gönderiliyor · 📴 Çevrimdışı (internet gelince otomatik gönderilir).
- Yerel modda eklediğin ürünler, **Hesap oluştur** dediğinde otomatik olarak yeni hesaba taşınır.

**Rumuz kuralları:** 3–20 karakter; harf, rakam, `.`, `-`, `_`. Büyük/küçük harf fark etmez, Türkçe harfler çevrilir (`Ömer` → `omer`). Her rumuz tek bir hesaba aittir.

**Şifremi unuttum:** E-posta istenmediği için kendi kendine sıfırlama yok. Firebase konsolu → Authentication → Users listesinden o hesabı silip aynı rumuzla yeniden hesap açılabilir (eski veriler o zaman görünmez).

**Güvenlik notu (jüri sorabilir):** Giriş Firebase Authentication ile yapılır; şifreler bizim kodumuzda veya veritabanında tutulmaz, Google tarafında şifrelenmiş (hash) olarak saklanır. Rumuz arka planda `rumuz@akillikiler.app` biçiminde bir kimliğe çevrilir (bu adrese e-posta gitmez). Firestore kuralları her kullanıcının **sadece kendi** verisine erişmesine izin verir; `firebase-ayar.js` içindeki `apiKey` gizli bir şifre değil, projenin kimliğidir ve herkese açık kodda durması normaldir.

## Son tarih nasıl hesaplanıyor?
Aşağıdaki tarihlerden **en erken olanı** geçerlidir:
- Paketteki **SKT**
- Taze ürünlerde **tahmin**: eklenme tarihi + (buzdolabı veya kiler süresi × olgunluk çarpanı)
- Açıldıysa: **açılış tarihi + açıldıktan sonraki gün**

## Araştırma verisi
"Tükettim" ve "Attım" butonları her ürünü geçmişe kaydeder (ürün, yer, tarih, son tarihe kaç gün kala). Bu kayıtlar H1 hipotezi (israf azalıyor mu?) için kullanılacak.

## Sıradaki adımlar
- [ ] Bildirimler (1 ay / 5 gün / 3 gün / 1 gün kala)
- [ ] Tarif önerisi modülü
- [ ] Geçmiş verisini dışa aktarma (Excel'e almak için)
- [x] Firebase ile cihazlar arası ortak liste (v0.3)
- [x] Rumuz + şifre ile giriş, GitHub Pages yayını (v0.4)
- [ ] Buzdolabı tablet ekranı modu (en sona)
