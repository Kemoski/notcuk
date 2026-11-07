<div align="center">

<img src="docs/icon.png" width="96" alt="Notçuk simgesi" />

# Notçuk

**Günün yapılacaklarını masana yapıştırılmış post-it'ler gibi tutan, tatlı ve tamamen çevrimdışı bir Android uygulaması.**

Yaptığını yeşil tikle işaretle, gün bitince yapılmayanlar kendiliğinden kırmızıya dönsün,
saatli işler için zamanında hatırlatma al.

[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-yellow.svg)](LICENSE)
![Platform](https://img.shields.io/badge/platform-Android-3ddc84)
![Expo SDK](https://img.shields.io/badge/Expo%20SDK-58-000020)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Testler](https://img.shields.io/badge/testler-96%20ge%C3%A7iyor-2e9e4f)
![Çevrimdışı](https://img.shields.io/badge/internet%20izni-yok-e5484d)

<img src="docs/demo.gif" width="300" alt="Notçuk tanıtım: görevlere tik atma, gün tamamlama, takvim, rutinler ve koyu tema" />

</div>

## Ekranlar

|                            Bugün                             |                       Görev düzenleyici                       |                         Gün tamamlandı                          |
| :----------------------------------------------------------: | :-----------------------------------------------------------: | :-------------------------------------------------------------: |
|   <img src="docs/screenshots/01-bugun.png" width="240" />    | <img src="docs/screenshots/02-duzenleyici.png" width="240" /> |   <img src="docs/screenshots/10-harika-is.png" width="240" />   |
|                      **Takvim ve seri**                      |                      **Kaçırılan görev**                      |                          **Rutinler**                           |
|   <img src="docs/screenshots/03-takvim.png" width="240" />   | <img src="docs/screenshots/06-gecmis-gun.png" width="240" />  | <img src="docs/screenshots/05-rutin-duzenle.png" width="240" /> |
|                 **Koyu tema (mantar pano)**                  |                          **Ayarlar**                          |                     **Ana ekran widget'ı**                      |
| <img src="docs/screenshots/09-bugun-koyu.png" width="240" /> |   <img src="docs/screenshots/07-ayarlar.png" width="240" />   |    <img src="docs/screenshots/11-widget.png" width="240" />     |

> Görüntülerdeki görevler uydurma örnek verilerdir.

## Özellikler

- **Post-it görünümü** — her görev hafif eğik, bantlı, köşesi kıvrık bir not; el yazısı (Caveat) ve okunaklı (Nunito) fontlar, noktalı kâğıt zemin.
- **Üç durum** — bekliyor, yapıldı (çizilerek dolan yeşil tik), kaçırıldı (kırmızı çarpı). Durum yalnızca renkle değil şekille de anlatılır.
- **Gün sonu** — ayarlanabilir gün sonu saati (23:59 ya da gece kuşları için 00:00–05:00). Gün bitince bekleyenler kırmızıya döner; **Bugüne taşı** ile yeni bir kopya açılır.
- **Hatırlatmalar** — saatli görevlere tam saatinde ya da 5/15/30/60 dk önce yerel bildirim; bildirimde **Yaptım ✓** ve **10 dk ertele** düğmeleri, uygulama kapalıyken de çalışır.
- **Akşam özeti** — seçtiğin saatte "Bugün 3 görevin kaldı"; hepsini bitirdiysen sessiz kalır.
- **Rutinler** — her gün, hafta içi ya da seçili günlerde kendiliğinden oluşan görevler.
- **Takvim ve seri** — her günün yeşil/kırmızı oranı, üst üste tamamen yeşil günlerin sayısı.
- **Tatlı ayrıntılar** — 8 uygulamaya özel sticker, boş listede uyuyan kedi, gün bitince konfeti ve "Harika iş!".
- **Ana ekran widget'ı** — bugünün ilk 5 görevi, dokununca uygulama açılır.
- **Yedekleme** — bütün veriyi tek bir JSON dosyasına aktar, istediğin yere kaydet, geri yükle.
- **Erişilebilirlik** — 48 dp dokunma alanları, Türkçe ekran okuyucu etiketleri ("Fizik ödevi, yapıldı").

## Gizlilik ve güvenlik

Notçuk'un **sunucusu, hesabı ve reklamı yoktur**. Release sürümünde `INTERNET` izni bile bulunmaz:
uygulama verini cihaz dışına gönderemez. Veriler yalnızca telefondaki SQLite veritabanında durur,
Android'in otomatik bulut yedeği kapalıdır; yedeği yalnızca sen alırsın.

Dışarıdan gelen her girdi (bağlantılar, yedek dosyaları) doğrulanır. Ayrıntılar ve açık bildirme
yolu için [SECURITY.md](SECURITY.md).

## Teknoloji

| Katman      | Kullanılan                                                                         |
| ----------- | ---------------------------------------------------------------------------------- |
| Çatı        | React Native 0.88 · Expo SDK 58 (development build) · TypeScript strict            |
| Yönlendirme | expo-router                                                                        |
| Veri        | expo-sqlite + Drizzle ORM (migration'lar, canlı sorgular)                          |
| Durum       | zustand                                                                            |
| Bildirim    | expo-notifications (yerel, kesin zamanlı), expo-task-manager                       |
| Arayüz      | react-native-svg, Reanimated 4, Gesture Handler 3, react-native-draggable-flatlist |
| Widget      | react-native-android-widget                                                        |
| Test        | Jest (jest-expo), Testing Library, better-sqlite3 ile gerçek SQL testleri          |

### Mimari

Özellik bazlı klasörler (`src/features/*`) ve ortak çekirdek (`src/core/*`); her özellikte
**data → domain → ui** katmanları. İş kuralları React'ten bağımsız, saf TypeScript modülleridir:

- `core/time/logicalDay.ts` — "bugün" hangi gün? (gün sonu 02:00 ise 01:30 hâlâ dündür)
- `features/today/domain/statusMachine.ts` — izin verilen durum geçişleri; geçersiz geçiş hata fırlatır
- `core/time/dayBoundaryService.ts` — gün sonunda bekleyenleri tek transaction'da kaçırıldı yapar
- `core/notifications/notificationService.ts` — tüm bildirim planlaması
- `features/recurring/domain/recurrence.ts` — tekrar kuralları

Kod hiçbir yerde doğrudan `new Date()` çağırmaz; zaman enjekte edilen bir `Clock`'tan okunur
(ESLint kuralıyla korunur). Böylece "saat 23:58, sonra 00:01" gibi senaryolar sahte saatle test edilir.

## Kurulum ve derleme

**Gereksinimler:** Node 20+, JDK 17, Android SDK (platform 35+, `cmake;3.31.6`), USB hata ayıklaması
açık bir Android telefon.

> Windows'ta proje yolunda Türkçe karakter (ör. `Masaüstü`) olmamalı; Gradle bu yolları bozuyor.
> Projeyi `C:\dev\notcuk` gibi bir yola koy.

```bash
npm install
npm run android:device   # development build'i telefona kurar ve Metro'yu başlatır
```

Kontroller:

```bash
npm run typecheck
npm run lint
npm test
```

### Bağımsız (release) APK

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
# android/app/build/outputs/apk/release/app-release.apk
```

Kendi imza anahtarınla imzalamak için `~/.gradle/gradle.properties` dosyasına şunları ekle
(anahtarı ve şifreleri **asla** repoya koyma):

```properties
NOTCUK_RELEASE_STORE_FILE=/anahtarin/yolu/notcuk-release.jks
NOTCUK_RELEASE_STORE_PASSWORD=...
NOTCUK_RELEASE_KEY_ALIAS=notcuk
NOTCUK_RELEASE_KEY_PASSWORD=...
```

Bu değişkenler yoksa release, Android'in hata ayıklama anahtarıyla imzalanır (yalnızca deneme için).

## Proje yapısı

```
app/                 expo-router ekranları (Bugün, görev/rutin düzenleyici, takvim, ayarlar)
src/core/            veritabanı, bildirimler, zaman, tema, ortak bileşenler, stickerlar
src/features/        today · task-editor · recurring · history · settings · backup · widget
src/i18n/tr.ts       bütün Türkçe metinler
plugins/             Expo config plugin'leri (CMake sürümü, release sıkılaştırma)
__tests__/           birim, bileşen ve gerçek SQLite testleri
PLAN.md              uygulamanın tam şartnamesi
```

## Lisans

[MIT](LICENSE) © 2026 Ali Kemal Akdeniz. Fontlar (Caveat, Nunito) SIL Open Font License altındadır;
simge, stickerlar ve çizimler bu projeye özeldir.
