# Teslim Takvimi Simülatörü

## Amaç ve kapsam

Teslim Takvimi, TNC Software Persona Yapay Zeka programının 32. dönemindeki dört proje envanterini aynı takvimde planlamak ve her envanterin teslim çıktılarını doğrulamak için kullanılır. Proje yazım dönemi **5–14 Aralık 2026**, resmî son teslim **14 Aralık 2026 saat 23.59** (İstanbul saati). Takvim, görevlerin süresi ve önkoşulları üzerinden planın tahmini bitişini hesaplar. Hazırlık kontrolü, resmî formdaki sekiz proje alanına karşılık gelir. [Portfolyo teslim duyurusu](https://groups.google.com/g/softwarepersonayapayzeka32/c/_An78pwLlOM) · [Web proje yönergesi](https://docs.google.com/document/d/1C7cc2bOmvhUH4eZNudznjhquBUpc8ycfzk3zG8Z-LEQ/edit)

Uygulamanın ana akışı görev ekleme veya düzenleme, zaman çizelgesini inceleme ve dosya ya da bağlantıyı dışarıda doğruladıktan sonra ilgili teslim kutusunu işaretleme adımlarından oluşur. Kutular hazırlık durumunu gösterir. Resmî teslim işlemini kullanıcı Google Form üzerinden tek seferde tamamlar. Proje verisi ve kutular aynı tarayıcıda yerel olarak saklanır.

[Ekran taslağı](Ekran-Taslagi.html) bölümler arasında gezinilebilen ve form alanları salt okunur olan bir önizlemedir. Kurgusal örnekte görevler 8–13 Aralık arasındadır. Üst özet 13 Aralık tahmini bitişini, 1 gün payı ve Python’un üç kutusuna karşılık gelen 3/8 ilerlemeyi gösterir. Gerçek plan, kullanıcının girdiği görevler ve kendi doğruladığı kutularla oluşur.

## Teknoloji ve yayın hedefi

| Parça | Seçim ve işlev |
| --- | --- |
| Uygulama | React bileşenleri, TypeScript veri sözleşmesi ve Vite derlemesi. Görevler ve işaretler kaynak durumdur. Takvim, tahmini bitiş, pay ve ilerleme bu veriden hesaplanır. |
| Arayüz | CSS Grid ile masaüstü düzeni ve günlük çizelge, Flexbox ile satır içi kontroller. Telefonda bölümler tek sütuna iner. |
| Saklama | `localStorage` içinde sürümlü JSON. Tarayıcı oturumları arasında görev ve onayları saklar. Veri kaynağı uygulamanın yayımlandığı tarayıcı kökeniyle sınırlıdır. |
| Yayın | Herkese açık GitHub deposu ve Netlify’da statik site. Netlify derleme komutu `npm run build`, yayın dizini `dist`. |

Yerel geliştirmede `npm ci`, `npm run dev`, `npm run build` ve `npm run preview` akışı kullanılır. [React durum modelleme](https://react.dev/learn/choosing-the-state-structure) · [Vite ile Netlify yayını](https://vite.dev/guide/static-deploy.html#netlify) · [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

## Dört eğitim ve sekiz teslim kontrolü

Eğitimler, sıraları ve gereksinim kimlikleri uygulama kodunda sabittir. Kullanıcı sekiz kutuyu ayrı ayrı işaretleyebilir. İlerleme sayacı, işaretli kutu sayısını sekize böler. Eğitim kartındaki sayaç yalnız o eğitimin kutularından hesaplanır.

| Eğitim (`CourseId`) | Gereksinim kimliği | Kullanıcının doğrulayacağı çıktı |
| --- | --- | --- |
| Basitleştirilmiş Python (`python`) | `python-report` | Açılabilen PDF veya DOCX rapor. Tek dosya, en çok 1 GB. |
| Basitleştirilmiş Python (`python`) | `python-slides` | Açılabilen PPTX sunum. Tek dosya, en çok 10 MB. |
| Basitleştirilmiş Python (`python`) | `python-colab` | Değerlendiricinin açabildiği Google Colab not defteri bağlantısı. |
| Web Geliştirme ve Yapay Zeka (`web`) | `web-live` | Açılan canlı site bağlantısı. Netlify veya eşdeğer bir barındırma. |
| Web Geliştirme ve Yapay Zeka (`web`) | `web-screenshot` | En az bir proje ekran görüntüsü. Tek PDF veya görsel dosyası, en çok 1 GB. |
| Web Geliştirme ve Yapay Zeka (`web`) | `web-github` | README içeren ve değerlendiricinin açabildiği herkese açık GitHub deposu bağlantısı. |
| Yapay Zeka ile İçerik Üretimi (`content`) | `content-canva` | Değerlendiricinin görüntüleyebildiği Canva sunumu bağlantısı. |
| Makine ve Derin Öğrenme Uygulamaları (`ml`) | `ml-report` | Açılabilen PDF veya belge. Tek dosya, en çok 1 GB. Kod bağlantısı bu belgenin içinde açılabilmeli. |

Formdaki ad soyad, e-posta onayı, dönem ve beyan alanları, sekiz proje kontrolünden ayrı form alanlarıdır. Dosya türleri ve boyutlar kontrol satırlarında bilgi olarak gösterilir. Uygulamadaki kutu, kullanıcının bu kontrolü yaptığını kaydeder. [Resmî proje teslim formu](https://forms.gle/fKFSzeWwoxXHvYjM7)

## Veri modeli ve yerel kayıt

```ts
type CourseId = 'python' | 'web' | 'content' | 'ml'

type RequirementId =
  | 'python-report'
  | 'python-slides'
  | 'python-colab'
  | 'web-live'
  | 'web-screenshot'
  | 'web-github'
  | 'content-canva'
  | 'ml-report'

type CalendarDate = `${number}-${number}-${number}`
type TaskId = string

type Task = {
  id: TaskId
  title: string
  courseId: CourseId | null
  durationDays: number
  prerequisiteIds: TaskId[]
}

type PlannerStateV1 = {
  version: 1
  planStartDate: CalendarDate
  tasks: Task[]
  checked: Record<RequirementId, boolean>
}
```

`planStartDate` tek planın başlangıç tarihidir. Varsayılan değer `2026-12-05` programın yazım başlangıcıdır, kullanıcı kendi çalışma başlangıcını değiştirebilir. Resmî son teslim tarihi ve saati kodda sabittir. `courseId: null`, genel son kontrol gibi dört eğitimi kapsayan bir görevi belirtir. `prerequisiteIds`, diğer eğitimlerin ve ortak görevlerin kimliklerini de içerebilir.

`tnc-32-teslim-takvimi` anahtarı altında yalnız `PlannerStateV1` saklanır. İlk kullanımda görev listesi boş ve sekiz kontrol işaretsizdir. Kullanıcı örnek planı yerel kaydını değiştirmeden açabilir ve kendi planına dönebilir. Bitiş tarihi, takvim satırları, teslim payı ve kontrol sayısı geçerli durumdan hesaplanır. Görev düzenleme formu, alanları kaydedilene kadar taslak olarak tutar. Kaydetme işlemi aday durumu doğrular, tablo ve özet aynı kabul edilmiş durumdan güncellenir.

Kayıt okunurken JSON, sürüm, alan tipleri ve görev bağımlılıkları doğrulanır. Kayda erişilemezse kullanıcı yapılan değişikliklerin bu oturumda kaldığını görür. Bozuk veya bilinmeyen sürümlü bir kayıt korunur ve güvenli boş oturum açılır. Okunamayan veriler hazır sayacına eklenmez. Kaydetme başarısız olursa ekranda oturumdaki son geçerli düzen görünür ve kalıcılık hatası bildirilir.

## Tarih hesabı ve doğrulama

1. Başlangıç tarihi, geçerli bir `YYYY-MM-DD` takvim tarihi olarak okunur. Hesap gün indeksleriyle yapılır. Hesabı yaparken yerel saat dilimi, saat ve yaz saati farklarından bağımsız takvim günleri kullanılır. Görünen tarih Türkçe biçimlendirilir.
2. Görevin kimliği benzersiz, adı başındaki ve sonundaki boşluklar kaldırıldığında dolu, süresi pozitif bir güvenli tam sayı olmalıdır. Önkoşullar mevcut görev kimliklerine işaret eder. Kendine bağımlılık ve tekrarlanan kimlikler reddedilir. Tüm dersleri kapsayan bağımlılık grafiği döngüsüz olmalıdır. Doğrulama hatası ilgili alanda açıklanır ve eski plan geçerli kalır.
3. Görevler, her görevin önkoşulları kendisinden önce gelecek biçimde sıralanır. Önkoşulsuz görevler plan başlangıcında başlar ve paralel ilerleyebilir. Birden çok önkoşulu olan görev, en geç biten önkoşulun ertesi günü başlar.
4. Bir görevin bitişi `başlangıç + süre − 1` gündür. Bir günlük görev başladığı gün biter. Tahmini plan bitişi tüm görevlerin en geç bitişidir. Boş planda takvim, bitiş ve marj için görev ekleme durumu gösterilir.
5. Son teslim payı `resmî teslim günü − tahmini bitiş günü` farkıdır. 13 Aralık bitişi **1 gün pay**, 14 Aralık bitişi **son teslim günü** olarak gösterilir. Negatif farkta **Plan teslim tarihine sığmıyor** uyarısı görünür. Resmî teslim saati her zaman özette görünür.
6. Kullanıcı bir görevi kaldırmak isterse ve başka görevler ona bağlıysa, arayüz bağlı görevleri gösterir ve önce ilgili bağlantıların düzenlenmesini ister. Geçerli silme veya düzenlemeden sonra tüm çizelge yeniden hesaplanır.

### Hesap örneği

Bu kurgusal örnekte plan başlangıcı 8 Aralık 2026’dır. Ortak görev, her eğitimin tamamlanmasına doğrudan ya da dolaylı olarak bağlıdır.

| Kimlik | Görev | Eğitim | Süre | Önkoşullar | Beklenen tarih |
| --- | --- | --- | ---: | --- | --- |
| `python-review` | Rapor ve sunumu gözden geçir | `python` | 1 | Yok | 8 Aralık |
| `web-build` | Arayüz ve görev takvimini geliştir | `web` | 3 | Yok | 8–10 Aralık |
| `content-plan` | Marka ve içerik planını hazırla | `content` | 2 | Yok | 8–9 Aralık |
| `ml-model` | Veriyi hazırla ve modeli değerlendir | `ml` | 3 | Yok | 8–10 Aralık |
| `content-canva` | Canva sunumunu hazırla | `content` | 3 | `content-plan` | 10–12 Aralık |
| `web-publish` | Mobil test ve yayın | `web` | 2 | `web-build` | 11–12 Aralık |
| `ml-report-review` | Raporu ve kod bağlantısını doğrula | `ml` | 2 | `ml-model` | 11–12 Aralık |
| `final-review` | Dört envanterin son kontrolü | `null` | 1 | `python-review`, `web-publish`, `content-canva`, `ml-report-review` | 13 Aralık |

Web yayını, Canva sunumu ve makine öğrenmesi rapor kontrolü 12 Aralık’ta biter. Ortak kontrol, Python dahil dört önkoşul bitince 13 Aralık’ta başlar ve biter. Python’un üç teslim kutusu işaretliyken toplam 3/8 görünür. Görev tarihleri ve kutu işaretleri kurgusaldır.

## Ekran düzeni

| Bölüm | Masaüstü | Telefon |
| --- | --- | --- |
| Özet | Proje adı ve resmî son teslim üstte. Tahmini bitiş, teslim payı ve sekiz alanın ilerlemesi yan yana. Bölüm bağlantıları eğitimler, takvim ve teslim kontrolüne gider. | Son teslim tarihi ilk görünümde. Üç özet değeri kısa etiketlerle görünür. |
| Eğitim kartları | Dört kart tek satırda. Her kartta eğitim adı, kontrol edilen alan sayısı ve o eğitimin teslim kontrolüne bağlantı bulunur. | Kartlar iki sütunda, 360 piksel ve altında tek sütunda. |
| Görevler ve zaman çizelgesi | Görev adı, eğitim ve tarih aralığı satırda görünür. Günler sütunlarda, görev süreleri çubuklarla gösterilir. Ekleme ve düzenleme formu ad, eğitim, süre ve önkoşulları kullanır. | Görevler aynı tarih aralıklarıyla dikey listelenir. |
| Teslim kontrolü | Sekiz etiketli kutu dört eğitim altında gruplanır. Her satırda çıktı türü ve varsa boyut sınırı görünür. | Aynı gruplar dikey ilerler. Kutular klavye ve dokunma ile kullanılabilir. |

Tarihleri, kalan payı, teslim aralığı uyarısını ve doğrulama hatalarını metinle göster. Form alanlarını görünür etiketlerle, hataları ilgili alanla ilişkilendir. Klavyeyle gezinmede odak görünür olmalıdır. Düzenlemeyi iptal etmek planı değiştirmez.

## Kabul ölçütleri ve Web envanteri

- Boş açılışta dört eğitim ve sekiz teslim kutusu görünür, sayaç 0/8 olur ve tahmini bitiş henüz gösterilmez.
- Görev ekleme ve düzenleme süreye, eğitim seçimine ve birden çok önkoşula izin verir. Ortak görev bütün eğitimlerin görevlerine bağlanabilir. Hatalı tarih, geçersiz süre ve döngü kaydedilemez. Bağlı görevin silinmesinde ilişkiler açıklanır.
- Hesap örneğinde önkoşulsuz görevler 8 Aralık’ta paralel başlar. Ortak kontrol 13 Aralık’ta biter ve 1 gün pay görünür. Sınır kontrolünde 14 Aralık’a tam sığan plan zamanında sayılır. Teslim aralığını aşan bir giriş kısa bir uyarıyla işaretlenir.
- Sekiz kutu bağımsız çalışır. Python’un üçü işaretlendiğinde Python 3/3, toplam 3/8 gösterir. Sayfa yenilenince görevler, plan başlangıcı ve kutular aynı tarayıcıda geri gelir. İşaretler resmî formu etkilemez.
- Ana akış telefon ve masaüstünde, görev düzenleme ve kutular klavyeyle doğrulanır. Takvim dar ekranda okunabilir kalır.
- README proje amacını, yerel kurulum ve çalıştırma komutlarını, teknoloji seçimini ve kullanılan yapay zeka desteğini açıklar. Yapay zeka bölümü gerçekten kullanıldığı aşamayı, somut katkıyı ve sonucun nasıl gözden geçirildiğini kaydeder. Örneğin bağımlılık döngüsü için önerilen bir kontrol, uygun örnek girişle doğrulanabilir.
- Temiz kurulumda Vite üretim derlemesi alınır. Netlify canlı bağlantısı ve herkese açık GitHub deposu değerlendirici erişimiyle açılır. Ana akışı gösteren en az bir ekran görüntüsü tek bir görsel veya PDF olarak hazırlanır. Kamusal örnek veriler kurgusal görevler ve kutularla oluşturulur.
