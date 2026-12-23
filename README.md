# Luma Planner

**[Tarayıcıda aç](https://hasanyahsitr.github.io/luma-planner/) · [ZIP indir](https://github.com/hasanyahsitr/luma-planner/releases/latest/download/Luma.zip) · [Sürümler](https://github.com/hasanyahsitr/luma-planner/releases)**

Luma, gününü Türkçe planlayabileceğin açık kaynak bir ajanda. Hesap açmadan çalışır. Kış köyünde her alışkanlık bir süsü aydınlatır. Su hedefin dahil tüm ışıkları yaktığında ağacın yıldızı parlar.

![Örnek verilerle Luma’da bir akşam](docs/luma.png)

## Hemen kullan

- **Web veya telefon** — [Luma'yı aç](https://hasanyahsitr.github.io/luma-planner/). İlk yükleme ve çevrimdışı hazırlık için internet gerekir. Destekleyen tarayıcılarda uygulamayı yükleyebilir veya ana ekrana ekleyebilirsin.
- **Bilgisayarda tek dosya** — [Luma.zip](https://github.com/hasanyahsitr/luma-planner/releases/latest/download/Luma.zip) dosyasını kalıcı bir klasöre çıkar. `Luma.html` dosyasına çift tıkla. Ek bir kurulum veya internet bağlantısı gerekmez. Chromium tabanlı tarayıcılarla test edildi. Bazı tarayıcılar yerel dosyaların veri kaydetmesini sınırlar.
- **Kendi sunucunda** — Aşağıdaki derlemeyi yap. `dist/` içeriğini HTTPS üzerinden statik olarak sun. Veritabanı veya API anahtarı gerekmez. Web sürümünün güncellenmesi için açık Luma sekmelerini kapatıp yeniden aç.

## Kış köyünü keşfet

- Bir süse dokun veya klavyeyle seçip Enter’a bas. İlgili kart da işaretlenir. Tekrar seçerek geri alabilirsin. Yedi süsten sonra zincirin altındaki sayfa düğmesini kullan.
- Mavi damladan su miktarını değiştir. Işık sayısına dokunarak tüm hedefleri tek listede gör.
- Sağ üstteki güneş veya ay düğmesiyle saati seç. Otomatik modda cihazın yerel saatine göre gündüz 07.00, gün batımı 17.00 ve gece 19.00’da başlar. Selamlama her zaman gerçek saate göre yapılır.
- **İstatistikler** içinde son 12 haftadan bir güne dokunarak o günün alışkanlıklarını gör. Doluluk, o gün için planlanan alışkanlıkların tamamlanma oranını gösterir. Su ayrı izlenir.

## İlk gün

1. **Bugün** ekranına `Yarın 18:00 yürüyüş 20dk #kolay !` yaz. Algılanan tarih, saat, süre ve enerji alanlarını kontrol edip Enter'a bas. `!` öncelik, `#zor` yüksek enerji demek. Belirtilmeyen süre 15 dakika. Özel ifadeleri düz metin olarak kullanmak için + düğmesinden ayrıntılı formu aç.
2. **Vaktime göre** ile boş vaktini ve enerjini seç. Bugün ve önceki günlerden uygun görevleri gör. Oynat düğmesi görev süresi kadar odak sayacı başlatır.
3. **Takvim → Boşluklara yerleştir** ile bir zaman aralığı seç. Luma saatli görevleri koruyup saatsiz olanlara önce önceliğe, sonra süreye göre yer önerir. Planı onaylayana kadar hiçbir saat değişmez. Sığmayanlar saatsiz kalır.
4. **Alışkanlıklar** bölümünde günleri, simgeleri ve hedefleri değiştir. Son yedi günün işaretlerini buradan düzeltebilirsin. Alışkanlığın günlerini değiştirirsen geçmiş çizelgesi de yeni düzene göre hesaplanır. Alışkanlığı silmek işaretlerini de siler.
5. **Ayarlar** bölümünden adını ve manzaranı seç. Kış köyü, koi göleti, yıldızlı gece ve mercan resifi mevcut. Hareketleri kapatabilirsin.

Günlük, uyku, ruh hali, bardak sayısı, sayfa ilerlemesi, görselli hedefler, aylık TL bütçesi ve son yedi günün özeti de uygulamanın içinde.

## Veriler ve sınırlar

Planların tarayıcının yerel depolamasına kaydedilir. Uygulama kullanıcı kayıtlarını bir sunucuya göndermez. Web sitesini açtığında barındırma sağlayıcısına olağan sayfa istekleri yapılır. Yerel kayıt ve yedekler şifrelenmez. Ortak cihazda hassas veriler için dikkatli ol. Aynı web kökenindeki diğer uygulamalar depolamaya erişebilir. Kendi kurulumun için ayrı bir alan adı veya alt alan adı kullanabilirsin.

**Ayarlar → Yedek indir** ile düzenli JSON yedeği al. Tarayıcı verilerini temizleme, özel pencereyi kapatma veya dosyayı taşıma kayıtlarına erişimi kaybettirebilir. Web ve dosya sürümleri ayrı depolar kullanır. **Yedekten yükle** mevcut kayıtların yerini alır. Otomatik cihazlar arası eşitleme yoktur. Uygulama 4,5 MB üzerindeki kayıtları reddeder. Tarayıcı limiti daha düşük olabilir. Görseller eklenirken küçültülür.

Takvimdeki ICS aktarımı tek seferlik bir kopyadır. Tekil etkinlikler göreve çevrilir. Yinelenen, iptal edilmiş, aynı kimliğe sahip veya desteklenmeyen saat dilimli kayıtlar atlanabilir. Tüm gün etkinliklerinde başlangıç günü kullanılır. Saatli görevler UTC, saatsiz görevler tüm gün etkinliği olarak dışa aktarılır. Görev durumu, enerji ve diğer Luma alanları için tam JSON yedeğini kullan.

## Geliştirme

Node.js 24 ve npm ile test edildi.

```sh
git clone https://github.com/hasanyahsitr/luma-planner.git
cd luma-planner
npm ci
npm run dev
```

[Yerel sunucuyu aç](http://127.0.0.1:4173). Dosya değişikliğinden sonra tarayıcıyı yenile. Geliştirme sırasında service worker kaydı yapılmaz.

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm start
```

Derleme `dist/` web paketini, `release/Luma.html` ve `release/Luma.zip` taşınabilir sürümlerini oluşturur. Tarayıcı testleri 4182 numaralı yerel portu kullanır. `npm run preview` örnek verilerle README ekran görüntüsünü yeniler.

## Katkı ve lisans

Hata raporunda tarayıcıyı ve tekrar adımlarını paylaş. Gerçek günlük, bütçe veya yedek dosyanı ekleme. Değişikliklere uygun bir test ekleyip bir pull request açabilirsin.

Luma'nın kodu [MIT](LICENSE) lisanslıdır. Bu proje için yapay zekâyla üretilen manzara ve alışkanlık çizimleri de aynı koşullarla paylaşılır. Plus Jakarta Sans ve Lora, Lucide, React, Zod ve ical.js kendi lisanslarını korur. Derleme lisansları HTML dosyasına ve `LICENSE.txt` içine ekler. [ical.js 2.2.1 kaynak kodu](https://registry.npmjs.org/ical.js/-/ical.js-2.2.1.tgz) MPL 2.0 kapsamındadır.
