# Post-it To-Do Uygulaması — Geliştirme Planı

Oct 27, 2026 · @Ali Kemal

## Özet ve kapsam

Uygulamanın adı şimdilik **Notçuk** (değiştirilebilir). Amacı tek: günün yapılacaklarını post-it görünümlü, tatlı çizimli bir listede tutmak; yapılanı yeşil tikle işaretlemek, gün bitince yapılmayanları otomatik kırmızıya çevirmek ve saatli işler için zamanında bildirim göndermek.

Uygulama tamamen **çevrimdışı ve tek kullanıcılı** çalışır. Hesap, sunucu ve internet bağlantısı gerekmez; veriler telefonda yerel veritabanında durur. Bu karar MVP'yi hızlandırır ve bildirimlerin internetsiz de çalışmasını sağlar.

**MVP'de olanlar:**

- Bugünün listesi: görev ekle, düzenle, sil, sürükleyerek sırala
- Durumlar: bekliyor, yapıldı (yeşil tik), kaçırıldı (kırmızı)
- Saatli görevler için yerel bildirim (varsayılan: 15 dk önce)
- Gün sonu saati ayarı ve otomatik kırmızıya çevirme
- Kaçırılan görevi tek dokunuşla bugüne taşıma
- Tatlı, el çizimi görünümlü arayüz ve tik animasyonu

**MVP sonrası (Faz 5–6):**

- Tekrarlayan görevler (her gün, hafta içi, haftanın belirli günleri)
- Takvim/geçmiş ekranı ve seri (streak) istatistiği
- Ana ekran widget'ı (telefon ekranında gerçek bir post-it gibi)
- Akşam özeti bildirimi ve JSON yedekleme/geri yükleme

## Eksik noktalar ve verilen kararlar

Fikirdeki on bir boşluğu aşağıdaki kararlarla kapattım. Her biri, Claude Code'un tahmin yürütmesine gerek kalmasın diye net yazıldı.

| #   | Eksik / belirsiz nokta                     | Karar                                                                                                                                                                                |
| --- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | "Gün biterse" ne zaman?                    | Ayarlardan seçilen **gün sonu saati**. Varsayılan 23:59. Gece kuşları için 00:00–05:00 arası da seçilebilir; o saate kadar yapılan işler hâlâ önceki güne sayılır.                   |
| 2   | Uygulama kapalıyken kırmızıya kim çevirir? | Arka planda sürekli çalışan bir iş yok. Durum **uygulama açıldığında veya ön plana geldiğinde** hesaplanır. Kullanıcı açmasa bile geçmiş gün görevleri ilk açılışta kırmızı görünür. |
| 3   | Kaçırılan görevin akıbeti                  | Kırmızı görev o günün kaydı olarak kalır, geri yeşile çevrilmez. "Bugüne taşı" butonu bugüne yeni bir kopya oluşturur.                                                               |
| 4   | Yanlışlıkla tik atılırsa                   | Yeşil tik **gün bitene kadar** geri alınabilir. Ayrıca işaretlemeden sonra 4 sn'lik "Geri al" snackbar'ı çıkar.                                                                      |
| 5   | Saatsiz ve saatli görev ayrımı             | Saat alanı isteğe bağlıdır. Saatsiz görev sadece listede durur; saatli görev bildirim alır ve listede saatine göre üstte gösterilir.                                                 |
| 6   | Bildirim ne zaman gelsin?                  | Görev başına seçilir: tam saatinde, 5/15/30/60 dk önce. Varsayılan 15 dk önce. Bildirimde "Yaptım" ve "10 dk ertele" butonları olur.                                                 |
| 7   | Telefon yeniden başlarsa                   | Planlanmış bildirimler açılışta yeniden kurulur (boot receiver). Ayrıca her uygulama açılışında bildirimler veritabanıyla eşitlenir.                                                 |
| 8   | Günlük rutinler (ödev, spor)               | Tekrarlayan görev şablonu. Her gün açılışta o güne ait örnekler üretilir. Faz 5.                                                                                                     |
| 9   | Gelecek güne görev ekleme                  | Görev eklerken tarih seçilebilir. Varsayılan bugün. Üstteki tarih şeridinden günler arası gezilir.                                                                                   |
| 10  | Veri kaybı                                 | Veriler yerel SQLite'ta. Faz 6'da JSON dışa/içe aktarma eklenir.                                                                                                                     |
| 11  | Dil ve saat dilimi                         | Arayüz Türkçe. Saatler cihazın yerel saat dilimine göre (Europe/Istanbul) planlanır; Türkçe karakterler (ğ, ş, ı, İ) tüm fontlarda test edilir.                                      |

Platform olarak önce **Android** hedeflenir; kod iOS'a da derlenebilir ama iOS testi Mac gerektirdiği için sonraya kalır.

## Teknoloji yığını

**React Native + Expo + TypeScript** seçildi. Tek kodla Android ve iOS çıkar; Expo'nun hazır modülleri (bildirim, SQLite, font) kurulumu kısaltır, TypeScript tip güvenliği sağlar. Expo Go bildirim ve native modüllerde kısıtlı olduğu için baştan development build (expo-dev-client) ile çalışılır. Claude Code paketleri Expo SDK'sıyla uyumlu olsun diye npx expo install ile kursun.

| Katman             | Paket                                                          | Neden                                                                      |
| ------------------ | -------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Çatı               | Expo (managed) + TypeScript strict                             | Native kurulum derdi yok, EAS ile APK                                      |
| Yönlendirme        | expo-router                                                    | Dosya tabanlı, temiz ekran geçişleri                                       |
| Durum yönetimi     | zustand                                                        | Az boilerplate, modüler store'lar, kolay test                              |
| Veritabanı         | expo-sqlite + drizzle-orm                                      | Tip güvenli sorgular, migration, canlı sorgu (useLiveQuery)                |
| Bildirim           | expo-notifications                                             | Zamanlanmış yerel bildirim, aksiyon butonlu kategoriler, Android kanalları |
| Arka plan aksiyonu | expo-task-manager                                              | Bildirimdeki "Yaptım"ı uygulama açılmadan işlemek için                     |
| Çizim              | react-native-svg                                               | El çizimi checkbox, post-it ve stickerlar                                  |
| Animasyon          | react-native-reanimated (+ isteğe bağlı lottie-react-native)   | 60 fps tik çizimi ve geçişler                                              |
| Hareketler         | react-native-gesture-handler + react-native-draggable-flatlist | Kaydırarak sil, sürükleyerek sırala                                        |
| Font               | expo-font + gömülü el yazısı fontu                             | Çevrimdışı çalışsın; Türkçe karakter desteği şart                          |
| Tarih              | date-fns (tr locale)                                           | Mantıksal gün hesabı ve biçimlendirme                                      |
| Kimlik             | expo-crypto (randomUUID)                                       | Görev kimlikleri                                                           |
| Widget (Faz 6)     | react-native-android-widget                                    | Ana ekranda post-it widget'ı                                               |
| Test               | jest-expo + React Native Testing Library                       | Birim ve bileşen testleri                                                  |

**Mimari:** feature-first klasörleme + üç katman (data → domain → ui). İş kuralları (durum hesaplama, gün sınırı, bildirim zamanı) React'ten bağımsız saf TypeScript modüllerinde durur; böylece arayüzsüz Jest testleri yazılabilir. Bileşenler veritabanına doğrudan değil, repository ve store üzerinden erişir.

**Bilinen risk:** uygulama tamamen kapalıyken bildirimdeki "Yaptım" aksiyonunun arka planda işlenmesi bazı Android sürümlerinde güvenilmez olabilir. Faz 3'te bu özellikle test edilir; sorun çıkarsa aksiyon uygulamayı kısa süreliğine açacak şekilde ayarlanır ya da Notifee kütüphanesine geçilir.

## Kullanıcı akışı

Uygulamada dört ekran var ve merkezde Bugün ekranı duruyor. Her açılışta önce gün toparlanır, sonra liste gösterilir.

&#91;embedded content: kullanıcı akışı · 7 ekran ve olay\]

Görev düzenleyici tam ekran değil, alttan açılan bir pencere (bottom sheet) olur; böylece liste görünür kalır. Bugün ekranındaki tipik hareketler: karta dokun = düzenle, kutuya dokun = tik, sola kaydır = sil, uzun bas = sürükle-sırala, kırmızı kartta "Bugüne taşı" butonu.

## Görev durum makinesi

Her görev üç durumdan birindedir ve geçişler yalnızca aşağıdaki oklarla olur. Bu kurallar `TaskStatusMachine` adlı saf bir TypeScript modülünde yazılır; izin verilmeyen geçiş hata fırlatır.

&#91;embedded content: görev durumları · 3 durum, 5 geçiş\]

Gün sonu geçince `Yapıldı` de kesinleşir; o andan sonra geri alınamaz. Kırmızı görev hiçbir zaman yeşile dönmez, sadece bugüne yeni bir kopya olarak taşınır.

**Rollover algoritması** (açılışta ve ön plana gelişte): `day < logicalToday` olan tüm `pending` görevleri tek bir transaction'da `missed` yap, bildirimlerini iptal et, `last_rollover_day` alanını güncelle. Aynı gün içinde tekrar çalışması sonucu değiştirmez.

## Veri modeli

Üç tablo yeterli: görevler, tekrar şablonları ve tek satırlık ayarlar. Durum (`status`) veritabanında saklanır ama "kaçırıldı" geçişini her zaman `DayBoundaryService` yapar.

**tasks**

| Alan                       | Tip                | Not                                                     |
| -------------------------- | ------------------ | ------------------------------------------------------- |
| id                         | TEXT (uuid)        | Birincil anahtar                                        |
| title                      | TEXT               | Zorunlu, en fazla 80 karakter                           |
| note                       | TEXT?              | İsteğe bağlı açıklama                                   |
| day                        | TEXT (YYYY-MM-DD)  | Görevin ait olduğu "mantıksal gün"                      |
| time                       | TEXT? (HH:mm)      | Boşsa saatsiz görev                                     |
| reminder\_offset\_min      | INTEGER?           | 0, 5, 15, 30, 60; boşsa bildirim yok                    |
| status                     | TEXT               | pending / done / missed                                 |
| sort\_order                | INTEGER            | Elle sıralama                                           |
| color                      | TEXT               | Post-it rengi: sarı, pembe, mavi, yeşil, mor            |
| sticker                    | TEXT?              | Seçilen tatlı çizim anahtarı (ör. `book`, `bag`, `cat`) |
| template\_id               | TEXT?              | Tekrarlayan şablondan geldiyse                          |
| carried\_from\_id          | TEXT?              | Kaçırılan bir görevden taşındıysa                       |
| notification\_id           | INTEGER?           | Planlanmış bildirimin int kimliği                       |
| created\_at, completed\_at | INTEGER (epoch ms) | completed\_at sadece done için                          |

**recurring\_templates** (Faz 5): id, title, note, time, reminder\_offset\_min, color, sticker, `rule` (daily / weekdays / custom), `weekdays` (ör. "1,3,5"), start\_day, end\_day?, is\_active.

**settings** (tek satır): day\_end\_time (varsayılan "23:59"), default\_reminder\_offset (15), evening\_summary\_time? (ör. "21:00"), theme (light/dark), last\_rollover\_day.

**"Mantıksal gün" kuralı:** gün sonu saati 02:00 ise, 01:30'da açılan uygulama hâlâ dünün listesini "bugün" olarak gösterir. Bu hesap tek bir fonksiyonda (`logicalToday(now, dayEndTime)`) yapılır ve her yerde o kullanılır.

## Bildirim sistemi ve izinler

Tüm bildirimler cihazda planlanan **yerel bildirimlerdir**; push sunucusu yoktur. Bütün planlama tek bir `NotificationService` üzerinden geçer.

**Kurallar:**

1. Saatli ve `reminder_offset_min` dolu bir görev kaydedilince bildirim planlanır: tetik zamanı = görev saati − offset.
2. Görev düzenlenirse eski bildirim iptal edilip yenisi kurulur; silinir, yapılır veya kaçırılırsa iptal edilir.
3. Tetik zamanı geçmişteyse bildirim kurulmaz.
4. Her uygulama açılışında `resyncAll()` çalışır: bekleyen tüm bildirimleri iptal eder, gelecekteki `pending` görevler için yeniden kurar. Bu, kaçan veya bozulan planlamaları düzeltir.
5. Bildirim aksiyonları: **"Yaptım ✓"** görevi uygulama açılmadan `done` yapar; **"10 dk ertele"** aynı bildirimi 10 dk sonraya kurar.
6. Bildirim metni: başlık = görev adı, gövde = "15 dk sonra · 14:30" gibi.
7. (Faz 6) Akşam özeti: ayarlanan saatte "Bugün 3 görevin kaldı" bildirimi.

**Android izinleri ve ayarları:**

- `POST_NOTIFICATIONS`: Android 13+ için çalışma anında istenir. İlk saatli görev eklenirken, kısa bir açıklama ekranından sonra sorulur.
- `SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM`: dakikası dakikasına bildirim için. İzin yoksa uygulama yaklaşık zamanlamaya düşer ve ayarlarda uyarı gösterir.
- `RECEIVE_BOOT_COMPLETED`: telefon yeniden başlayınca bildirimleri geri kurmak için.
- Bildirim kanalı: "Görev hatırlatıcıları" (yüksek önem) ve Faz 6'da "Günlük özet" (normal önem).
- Pil optimizasyonu: bazı üreticilerde (Xiaomi, Samsung vb.) bildirimler gecikebilir. Ayarlar ekranına "Bildirimler gecikiyorsa" yardım satırı ve sistemin pil ayarına giden kısayol eklenir.

**iOS (sonra):** izin ilk açılışta istenir; iOS en fazla 64 bekleyen yerel bildirime izin verdiği için yalnızca en yakın 64 bildirim planlanır.

## Tasarım dili

Hedef his: masaya yapıştırılmış, elle karalanmış post-it'ler. Her şey hafif eğri, el çizimi ve sıcak renkli olacak; kurumsal ya da düz "Material" görünüm olmayacak.

**Görsel öğeler:**

- **Görev kartı:** her görev küçük bir post-it. Hafif rastgele eğim (−1.5° ile +1.5° arası, görev id'sinden türetilir; böylece her açılışta aynı kalır), üstte bant şeridi, yumuşak gölge.
- **Checkbox:** react-native-svg ile el çizimi titrek kare. Bekliyor = boş kare. Yapıldı = içine çizilerek dolan **yeşil tik** (yaklaşık 400 ms çizim animasyonu + küçük zıplama). Kaçırıldı = **kırmızı çarpı**; kart soluk kırmızıya döner, başlığın üstü çizilir.
- **Görev etiketi:** "1. Fizik ödevi" biçiminde sıra numarası + başlık, el yazısı fontuyla.
- **Stickerlar:** her göreve isteğe bağlı küçük bir çizim (kitap, çanta, kahve, spor ayakkabısı, alışveriş sepeti, kedi, yıldız, kalp). Uygulamanın kendi SVG'leri olarak çizilir; telifli karakter kullanılmaz.
- **Boş liste:** uyuyan bir kedi çizimi ve "Bugün liste bomboş, keyfine bak" yazısı.
- **Gün tamamlandığında:** tüm görevler yeşilse küçük konfeti ve "Harika iş!" mesajı.

**Renk paleti (post-it tonları):** sarı #FFF3A3, pembe #FFC8DD, mavi #BDE0FE, yeşil #C7F0BD, mor #E2CFFF. Durum renkleri: yeşil tik #2E9E4F, kırmızı #E5484D. Arka plan: hafif kâğıt dokulu krem #FBF7EF; koyu temada mantar pano kahvesi.

**Font:** gömülü bir el yazısı fontu (Google Fonts'tan OFL lisanslı). Seçmeden önce ğ, Ğ, ş, Ş, ı, İ, ç, ö, ü harflerinin hepsinin düzgün göründüğü test edilmeli; desteklemeyen font elenir. Sayılar ve saatler için okunaklı ikinci bir font kullanılabilir.

**Erişilebilirlik:** durum sadece renkle anlatılmaz (tik ve çarpı şekli de var); dokunma alanları en az 48 dp; ekran okuyucu etiketleri Türkçe ("Fizik ödevi, yapıldı").

## Proje klasör yapısı

Her özellik kendi klasöründe durur; ortak servisler `core/` altındadır. Bir dosya 300 satırı geçerse bölünür.

```
notcuk/
├── app/                           # expo-router ekranları
│   ├── _layout.tsx                # başlatma: DB migration, bildirim kurulumu, tema
│   ├── index.tsx                  # Bugün ekranı
│   ├── task/[id].tsx              # ekle/düzenle (bottom sheet / modal)
│   ├── history.tsx                # Takvim / geçmiş (Faz 5)
│   └── settings.tsx
├── src/
│   ├── core/
│   │   ├── db/                    # drizzle şeması, client, migrations/
│   │   ├── notifications/         # NotificationService, kategoriler, arka plan görevi
│   │   ├── time/                  # logicalToday, DayBoundaryService, Clock
│   │   ├── theme/                 # renkler, fontlar, kâğıt dokusu
│   │   └── components/            # HandDrawnCheckbox, PostItCard, StickerIcon
│   ├── features/
│   │   ├── today/                 # store, repository, bileşenler
│   │   ├── task-editor/
│   │   ├── history/               # Faz 5
│   │   ├── recurring/             # Faz 5
│   │   └── settings/
│   └── i18n/                      # Türkçe metinler (tr.ts)
├── assets/
│   ├── fonts/
│   ├── stickers/                  # uygulamaya özel SVG çizimler
│   └── textures/
├── __tests__/                     # Jest birim + bileşen testleri
├── app.json                       # izinler, bildirim ikonu, config plugin'ler
├── CLAUDE.md                      # bu planın özeti + kod kuralları
└── package.json
```

**Zaman soyutlaması:** kod hiçbir yerde doğrudan `new Date()` veya `Date.now()` çağırmaz; `Clock` arayüzü (`now(): Date`) parametre olarak verilir. Böylece testlerde "saat 23:58, sonra 00:01" gibi senaryolar sahte saatle denenebilir.

## Fazlar ve kabul kriterleri

Yedi faz var; her faz telefonda çalışan bir sürümle biter. Claude Code her fazın sonunda durup ne yaptığını özetlemeli ve onay beklemeli. Kutuları tamamlandıkça işaretleyebilirsin.

**Faz 0 — Kurulum**

- [ ] Expo (TypeScript) projesi `notcuk`, paketler eklendi, ESLint + Prettier açık
- [ ] Klasör yapısı ve CLAUDE.md oluşturuldu
- [ ] Development build (expo-dev-client) emülatörde ve gerçek Android telefonda açılıyor

**Faz 1 — Görev CRUD ve yerel veritabanı**

- [ ] expo-sqlite + Drizzle şeması ve `TaskRepository`
- [ ] Bugün ekranı: listele, ekle (bottom sheet), düzenle, kaydırarak sil (geri al ile), sürükleyerek sırala
- [ ] Tarih şeridiyle günler arasında gezinme ve ileri tarihe görev ekleme
- [ ] Kabul: uygulama kapatılıp açılınca görevler aynen duruyor

**Faz 2 — Durum makinesi ve gün sonu**

- [ ] `logicalToday` ve `DayBoundaryService` (Clock enjekteli)
- [ ] Tik atma, gün içinde geri alma, 4 sn'lik geri al snackbar'ı
- [ ] Açılışta ve ön plana gelişte geçmiş günlerin `pending` görevleri `missed` oluyor
- [ ] "Bugüne taşı" aksiyonu
- [ ] Ayarlar: gün sonu saati seçimi
- [ ] Kabul: sahte saatle 23:58 → 00:01 testi geçiyor; gün sonu 02:00 iken 01:30'daki görev hâlâ bugüne sayılıyor

**Faz 3 — Bildirimler**

- [ ] `NotificationService`: planla, iptal et, `resyncAll`
- [ ] İzin akışı (açıklama ekranı → sistem izni), exact alarm yoksa uyarı
- [ ] "Yaptım" ve "10 dk ertele" aksiyonları
- [ ] Boot sonrası yeniden kurulum
- [ ] Kabul: 2 dk sonraya kurulan görev, uygulama kapalı ve telefon kilitliyken bildirim veriyor; "Yaptım" görevi yeşile çeviriyor

**Faz 4 — Tatlı arayüz**

- [ ] PostItCard, HandDrawnCheckbox, tik ve çarpı animasyonları
- [ ] Sticker seçici ve 8 adet uygulamaya özel SVG sticker
- [ ] Boş liste çizimi, gün tamamlama konfetisi, koyu tema
- [ ] Kabul: 60 fps akıcılık; Türkçe karakterler fontta sorunsuz

**Faz 5 — Tekrarlayan görevler ve geçmiş**

- [ ] Şablon CRUD; her gün açılışta o günün örnekleri bir kez üretiliyor (çift üretim yok)
- [ ] Takvim ekranı: her gün yeşil/kırmızı oranına göre renkli nokta
- [ ] Seri sayacı (üst üste tamamen yeşil günler)

**Faz 6 — Ekstralar ve yayın**

- [ ] Ana ekran widget'ı (bugünün ilk 5 görevi, dokununca uygulama açılır)
- [ ] Akşam özeti bildirimi
- [ ] JSON dışa/içe aktarma
- [ ] Uygulama ikonu, splash, EAS Build ile imzalı release APK

## Test planı

En riskli iki parça gün sınırı ve bildirimlerdir; testlerin ağırlığı onlarda olmalı.

**Birim testleri (sahte Clock ile):**

- `logicalToday`: gün sonu 23:59 ve 02:00 için gece yarısı öncesi ve sonrası
- Rollover: dünkü `pending` → `missed`; `done` ve bugünkü görevler değişmez; iki kez çalışınca sonuç aynı
- Geri alma: aynı gün `done` → `pending` olur; ertesi gün olmaz
- Bugüne taşı: yeni görev bugüne eklenir, `carried_from_id` dolu, eski kayıt `missed` kalır
- Bildirim zamanı hesabı: offset, geçmiş zaman, gün değişimi (00:10'daki görev için 15 dk önce = önceki gün 23:55)
- Tekrarlayan şablon: hafta içi kuralı cumartesi örnek üretmez; aynı gün iki açılışta çift örnek oluşmaz

**Bileşen testleri (Testing Library):** görev ekleme akışı, tik animasyonu sonrası durum, boş liste görünümü.

**Elle test listesi (gerçek telefonda):**

1. Bildirim izni reddedilince uygulama çökmeden uyarı gösteriyor mu?
2. Uygulama tamamen kapalıyken bildirim geliyor mu?
3. Telefon yeniden başlatıldıktan sonra bildirim geliyor mu?
4. Telefon saati elle ileri alınınca açılışta görevler kırmızıya dönüyor mu?
5. Pil tasarrufu modunda bildirim gecikmesi ne kadar?

## Claude Code'a verilecek başlangıç promptu

Bu dokümanı Markdown olarak dışa aktar ve boş proje klasörüne `PLAN.md` adıyla koy. Sonra Claude Code'u o klasörde açıp aşağıdaki promptu yapıştır.

```
Bu klasördeki PLAN.md, yapacağımız mobil uygulamanın tam şartnamesidir.
Önce dosyayı baştan sona oku.

Kurallar:
- React Native + Expo + TypeScript (strict), Android öncelikli.
  Paketleri npx expo install ile kur; Expo Go değil development build kullan.
- PLAN.md'deki fazları sırayla uygula. Bir fazı bitirince DUR:
  ne yaptığını, nasıl test edeceğimi ve kabul kriterlerinin durumunu özetle,
  benim onayımı bekle.
- Modüler yaz: feature-first klasörleme, iş kuralları React'ten bağımsız
  saf TypeScript modüllerinde, new Date() yerine parametre olarak verilen Clock.
- Kararı PLAN.md'de olan bir konuda kendi başına farklı karar verme.
  Planda olmayan veya çelişkili bir şey görürsen önce bana sor.
- Her fazda ilgili Jest testlerini yaz ve çalıştır; tsc --noEmit ve eslint temiz olsun.
- Arayüz metinleri Türkçe.

İlk iş: Faz 0'ı yap ve PLAN.md'yi özetleyen kısa bir CLAUDE.md oluştur
(mimari, kod kuralları, komutlar). Sonra dur.
```

**İpuçları:**

- Her faz sonunda uygulamayı gerçek telefonunda dene; bildirim ve gün sonu davranışı emülatörde yanıltıcı olabilir.
- Faz bittiğinde git commit at (`faz-2: durum makinesi`). Bir şey bozulursa geri dönmek kolaylaşır.
- Claude Code bir fazda takılırsa yalnızca o fazın kabul kriterlerini yeniden ver; bütün planı tekrar yapıştırmana gerek yok.
