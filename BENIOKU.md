# Akıllı Kiler – Sürüm 0.6

## Dosyalar
| Dosya | Ne işe yarar |
|---|---|
| `index.html` | Ekranların iskeleti (liste sayfası, ekleme formu, alt menü) |
| `style.css` | Renkler, düzen, telefona uygun görünüm |
| `urunler.js` | **Ürün veritabanı** (60 ürün, saklama süreleri). Değerler TASLAK, kaynaktan doğrula! |
| `app.js` | Uygulamanın mantığı: son tarih hesabı, liste, ekleme, açma, tüketme/atma, giriş ekranı |
| `ayarlar.js` | Tema ve bildirim tercihleri (her cihazda ayrı saklanır) |
| `bildirim.js` | Son tarih bildirimleri; hem sayfa hem `sw.js` kullanır |
| `veri.js` | **Veri katmanı**: e-posta veya rumuz + şifre ile giriş, bulut modu (Firebase) veya yerel mod |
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

**Güncelleme yaparken:** değişen dosyaları aynı şekilde tekrar yükle (üzerine yazar). Her güncellemede `sw.js` içindeki `SURUM` değerini artır (`v6` → `v7`), yoksa telefonlar eski sürümü göstermeye devam edebilir.

## Telefona ve bilgisayara kurma
Uygulama tek kodla telefonda, Windows'ta ve Mac'te çalışır (PWA). Geniş ekranda liste solda, ürün ekleme formu sağda görünür.
- **Android (Chrome):** adresi aç → menü (⋮) → **Ana ekrana ekle / Uygulamayı yükle**.
- **iPhone (Safari):** adresi aç → Paylaş (⬆️) → **Ana Ekrana Ekle**.
- **Windows / Mac (Chrome veya Edge):** **Ayarlar → Uygulamayı bu cihaza kur** butonu ya da adres çubuğundaki kurulum simgesi.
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
- Uygulamayı ilk açışta **Hesap oluştur** → e-posta adresin (önerilir) ya da bir rumuz (örn. `omer_42`) ve en az 6 karakterli şifre belirle.
- Başka bir cihazda (telefon, okul bilgisayarı, tablet) adresi aç → **Giriş yap** → aynı rumuz ve şifre. Dolabın kaldığı yerden gelir.
- Cihaz girişi hatırlar; uygulama her açıldığında şifre sorulmaz.
- Aynı evdeki herkes aynı rumuz ve şifreyle girerse hepsi aynı dolabı görür; biri ürün eklediğinde diğerlerinde **anında** görünür.
- Hesabı görmek veya çıkış yapmak için **Ayarlar → Hesap**. Çıkış yapınca veriler silinmez, bulutta kalır.
- Başlıktaki durum: Eşitlendi, Gönderiliyor veya Çevrimdışı (internet gelince otomatik gönderilir).
- Yerel modda eklediğin ürünler, **Hesap oluştur** dediğinde otomatik olarak yeni hesaba taşınır.

**Rumuz kuralları:** 3–20 karakter; harf, rakam, `.`, `-`, `_`. Büyük/küçük harf fark etmez, Türkçe harfler çevrilir (`Ömer` → `omer`). Her rumuz tek bir hesaba aittir.

**Şifremi unuttum:** E-postayla açılan hesapta giriş ekranına e-postanı yaz → **Şifremi unuttum** → gelen bağlantıyla yeni şifre belirle (Spam klasörüne de bak). Rumuzla açılan hesapların şifresi sıfırlanamaz.

**Güvenlik notu (jüri sorabilir):** Giriş Firebase Authentication ile yapılır; şifreler bizim kodumuzda veya veritabanında tutulmaz, Google tarafında şifrelenmiş (hash) olarak saklanır. Rumuz arka planda `rumuz@akillikiler.app` biçiminde bir kimliğe çevrilir (bu adrese e-posta gitmez). Firestore kuralları her kullanıcının **sadece kendi** verisine erişmesine izin verir; `firebase-ayar.js` içindeki `apiKey` gizli bir şifre değil, projenin kimliğidir ve herkese açık kodda durması normaldir.

## Ayarlar
- **Görünüm:** Açık, Koyu veya Otomatik (cihazın temasına uyar).
- **Bildirimler:** Aç/kapa anahtarı ve hangi günlerde haber verileceği (1 ay, 5, 3, 1 gün kala, son gün). Bir ürün için aynı eşikte bir kez bildirim gelir; birden fazla ürün tek bildirimde toplanır.

**Bildirim ne zaman gelir?**
| Cihaz | Uygulama açılınca / açıkken | Uygulama kapalıyken |
|---|---|---|
| Android, Windows, Mac (Chrome/Edge, kurulu) | Evet | Tarayıcı uygun görürse, saati belli değil |
| iPhone (Ana Ekrana eklenmiş) | Evet | Hayır |

## Son tarih nasıl hesaplanıyor?
Aşağıdaki tarihlerden **en erken olanı** geçerlidir:
- Paketteki **SKT**
- Taze ürünlerde **tahmin**: eklenme tarihi + (buzdolabı veya kiler süresi × olgunluk çarpanı)
- Açıldıysa: **açılış tarihi + açıldıktan sonraki gün**

## Araştırma verisi
Yanlış dokunma 6 saniye içinde **Geri al** ile düzeltilir ve kayıt silinir. "Tükettim" ve "Attım" butonları her ürünü geçmişe kaydeder (ürün, yer, tarih, son tarihe kaç gün kala). Bu kayıtlar H1 hipotezi (israf azalıyor mu?) için kullanılacak.

## Sıradaki adımlar
- [x] Bildirimler: cihaz üzerinde kontrol (v0.6)
- [ ] Uygulama kapalıyken kesin bildirim, iPhone dahil (GitHub Actions + FCM)
- [ ] Tarif önerisi modülü
- [ ] Geçmiş verisini dışa aktarma (Excel'e almak için)
- [x] Firebase ile cihazlar arası ortak liste (v0.3)
- [x] Rumuz + şifre ile giriş, GitHub Pages yayını (v0.4)
- [x] E-posta ile giriş + şifre sıfırlama (v0.5)
- [x] Yeni arayüz, ayarlar, koyu tema, geri al (v0.6)
- [ ] Buzdolabı tablet ekranı modu (en sona)
