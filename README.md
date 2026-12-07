# Teslim Takvimi Simülatörü

TNC Software Persona Yapay Zeka Mesleki Gelişim Programı’nın 32. dönemi için geliştirilen bir görev planlama ve teslim kontrolü uygulaması. Dört eğitimin görevlerini tek takvimde toplar. Görev süreleri ve önkoşulları üzerinden tahmini bitişi hesaplar ve **14 Aralık 2026 saat 23.59** son teslimine kadar kalan payı gösterir. [Web proje yönergesi](https://docs.google.com/document/d/1C7cc2bOmvhUH4eZNudznjhquBUpc8ycfzk3zG8Z-LEQ/edit)

## Uygulama nasıl kullanılır?

1. **Planın başlangıcı** alanını ayarla. **Görev ekle** ile görevin adını, eğitimini, takvim günü cinsinden süresini ve varsa önkoşullarını gir.
2. Görevleri çizelgede incele. Bağımsız işler paralel ilerleyebilir. Bir görev, en geç biten önkoşulunun ertesi günü başlar. Görev süresini düzenlediğinde tahmini bitiş ve teslim payı yeniden hesaplanır.
3. Dosyayı açtıktan veya bağlantıya değerlendirici erişimini doğruladıktan sonra ilgili teslim kutusunu işaretle. Sekiz alan Python için üç, Web için üç, İçerik Üretimi için bir ve Makine ve Derin Öğrenme için bir alan olarak gruplanır. Resmî gönderim Google Form’da yapılır. [Resmî teslim formu](https://forms.gle/fKFSzeWwoxXHvYjM7)

Görevler ve kontrol işaretleri aynı tarayıcıda ve site adresinde saklanır. **Örnek planı aç** düğmesi, 13 Aralık’ta biten ve bir gün teslim payı bırakan salt okunur bir plan gösterir. Bu görünümdeki görevler ve işaretler kurgusaldır. **Kendi planıma dön** ile kayıtlı planına geri dönersin.

## Kurulum

Node.js **22.12.0 veya üzeri** ve npm gerekir. Visual Studio Code’da proje klasörünü aç. Terminalde `package.json` dosyasının bulunduğu dizinde şu komutları çalıştır.

```bash
npm ci
npm run dev
```

Vite’ın terminalde gösterdiği yerel bağlantıyı tarayıcıda aç. Üretim derlemesini alıp yerelde önizlemek için şu komutları kullan.

```bash
npm run build
npm run preview
```

`npm run build`, TypeScript denetimini çalıştırır ve dağıtıma hazır statik dosyaları `dist/` dizinine yazar.

## Kullanılan teknolojiler

| Teknoloji | Projedeki görevi |
| --- | --- |
| React | Eğitim kartları, görev formu, zaman çizelgesi ve teslim kontrolü bileşenleri |
| Vite | Yerel geliştirme sunucusu ve statik üretim derlemesi |
| TypeScript | Görev, eğitim ve teslim alanlarının tipleri |
| Saf CSS | Masaüstü zaman çizelgesi, dar ekranda görev listesi ve form stilleri |
| `localStorage` | Görevlerin, plan başlangıcının ve sekiz teslim işaretinin sürümlü yerel kaydı |
| Node.js test çalıştırıcısı | Takvim hesabı, veri doğrulama ve yerel kayıt testleri |

Veri alanları ve önkoşul hesabı tasarım belgesinde açıklanmıştır. [Tasarım ve veri modeli](Tasarim-ve-Veri-Modeli.md)

## Test

```bash
npm test
```

Sekiz otomatik test örnek takvimi, paralel ve eğitimler arası görevleri, son teslim günü hesabını, geçersiz önkoşulları ve yerel kayıt davranışını kapsar. [Test dosyası](tests/planner.test.mjs)

Tarayıcı akışını boş bir planla denemek için uygulamayı gizli bir pencerede aç.

1. **Örnek planı aç**. Özette **13 Aralık**, **1 gün** teslim payı ve **3 / 8** kontrol gör.
2. Kendi planına dön ve boş bir test planını **8 Aralık 2026** tarihinde başlat. İkişer günlük iki görev ekle ve ikinci görevi ilkine bağla. Tahmini bitiş **11 Aralık** olmalı. İlk görevi dört güne çıkarınca bitiş **13 Aralık** olarak güncellenmeli.
3. İkinci görevi ilk görevin önkoşulu olarak da eklemeyi dene. Uygulama döngüyü engellemeli ve geçerli planı korumalı.
4. Sekiz kutuyu sırayla işaretle, sonra birinin işaretini kaldır ve sayfayı yenile. **7 / 8** sayacı ve görev düzenlemeleri aynı tarayıcıda korunmalı.

## Yapay zekâ kullanımı

Geliştirme sürecinde OpenAI Codex kullanıldı. Katılımcı proje fikrini seçti, zamanında teslim odaklı kapsamı belirledi ve ekran taslağıyla veri modeli üzerinden ilk sürüme geçilmesini onayladı.

| Aşama | Yapay zekânın katkısı | Doğrulama |
| --- | --- | --- |
| Fikir ve kapsam | Uygulama seçenekleri önerdi ve seçilen fikri TNC’nin dört envanterine uyarladı. | Eğitimler, son teslim tarihi ve sekiz kontrol alanı program duyurusu ve teslim formuyla karşılaştırıldı. |
| Ekran ve veri modeli | Masaüstü ve telefon taslağını, görev önkoşullarını ve yerel kayıt modelini hazırladı. | Örnek takvimde ortak son kontrolün 13 Aralık’ta bittiği hesaplandı ve ekran taslağı farklı genişliklerde incelendi. |
| Uygulama geliştirme | React bileşenlerini, takvim hesabını, döngü kontrolünü ve tarayıcıda kayıt akışını yazdı. | Geçerli ve döngülü görev zincirleri otomatik testlerle çalıştırıldı. |
| Tarayıcı testi ve hata ayıklama | Tarayıcı kontrollerini yazdı ve eğitim alanının etiketini seçim kutusuyla ilişkilendirdi. | Görev ekleme ve düzenleme, sekiz kutunun bağımsız çalışması ve yenileme sonrası kayıt tarayıcıda doğrulandı. |
| Dokümantasyon | README taslağını, çalıştırma komutlarını ve beklenen test sonuçlarını belgeledi. | Kurulum, otomatik test ve üretim derlemesi temiz bir proje kopyasında çalıştırıldı. |
