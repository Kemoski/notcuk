# Notçuk — Claude Code notları

Tam şartname: [PLAN.md](PLAN.md). Bu dosya onun kısa özeti ve kod kurallarıdır.
PLAN.md'de kararı verilmiş bir konuda farklı karar verme; planda olmayan ya da
çelişkili bir şey görürsen önce kullanıcıya sor.

## Ürün

Post-it görünümlü, çevrimdışı, tek kullanıcılı günlük yapılacaklar uygulaması.
Görev durumları: `pending` → `done` (yeşil tik, gün bitene kadar geri alınabilir) /
`missed` (kırmızı, gün sonunda otomatik). Kaçırılan görev "Bugüne taşı" ile yeni
kopya olarak bugüne gelir. Saatli görevlere yerel bildirim (varsayılan 15 dk önce).
Gün sınırı ayarlanabilir gün sonu saatiyle belirlenir: `logicalToday(now, dayEndTime)`.

## Yığın

Expo SDK 58 (managed, CNG — `android/` elle düzenlenmez, ayarlar `app.json`'da),
React Native 0.88, TypeScript strict, expo-router, zustand, expo-sqlite + drizzle-orm,
expo-notifications, react-native-svg, reanimated 4, date-fns (tr). Android öncelikli.
Expo Go değil, development build (expo-dev-client).

Expo her SDK'da API değiştirir; Expo/RN API'si yazmadan önce
https://docs.expo.dev/versions/v58.0.0/ belgelerine bak, ezberden yazma.

## Mimari

- Feature-first: `src/features/<özellik>/`, ortak servisler `src/core/`
  (db, notifications, time, theme, components). Ekranlar `app/` (expo-router).
- Katmanlar: data (repository, drizzle) → domain (saf TS iş kuralları) → ui.
  İş kuralları (durum makinesi, gün sınırı, bildirim zamanı) React'ten bağımsızdır.
- Bileşenler veritabanına doğrudan değil, repository ve store üzerinden erişir.

## Kod kuralları

- `new Date()` / `Date.now()` yasak; `Clock` (`src/core/time/clock.ts`) parametre
  olarak verilir. ESLint bunu zorlar.
- Paketler yalnızca `npx expo install <paket>` ile eklenir.
- Bir dosya 300 satırı geçerse bölünür.
- Arayüz metinleri Türkçe ve `src/i18n/tr.ts` içinde; bileşenlerde sabit metin yok.
- Import alias: `@/` → `src/`.
- Her fazda ilgili Jest testleri (`__tests__/`) yazılır; zaman senaryoları `fixedClock` ile.

## Komutlar

```bash
npm run android:device   # dev build'i USB'deki telefona derle-kur, Metro'yu başlat
npm start                # sadece Metro (dev client için)
npm run typecheck        # tsc --noEmit
npm run lint             # expo lint (ESLint + Prettier uyumlu)
npm run format           # prettier --write
npm test                 # jest (jest-expo)
npm run db:generate      # drizzle-kit migration üret
```

Bir faz bitmeden önce typecheck, lint ve test temiz olmalı.

Günlük kullanım için bağımsız sürüm (JS gömülü, Metro gerekmez; önce Metro'yu durdur):

```powershell
cd android
.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a
# çıktı: android\app\build\outputs\apk\release\app-release.apk
```

Release imzası `plugins/withReleaseHardening.js` ile: anahtar bilgileri repoda değil,
`~/.gradle/gradle.properties` içindeki `NOTCUK_RELEASE_*` değişkenlerinde. Yoksa debug
anahtarıyla derlenir. Anahtar dosyasını ya da şifreleri asla repoya ekleme.

## Ortam (Windows)

JDK 17 (Temurin) `JAVA_HOME`, Android SDK `ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk`.
Proje yolunda Türkçe karakter (ör. `Masaüstü`) olmamalı: Windows'un Cp1254 kodlaması
Gradle/autolinking yollarını bozuyor. Projeyi ASCII bir yola koy (ör. `C:\dev\notcuk`)
ve native komutları (`expo prebuild`, `expo run:android`, Gradle) oradan çalıştır.

Native derleme SDK'da `cmake;3.31.6` ister (`plugins/withCmakeVersion.js`); eski
CMake'in ninja'sı 260 karakter sınırına takılıyor. Kurulum:
`sdkmanager "cmake;3.31.6"` (cmdline-tools `%ANDROID_HOME%\cmdline-tools\latest`).

Test telefonu Xiaomi: `adb install` `INSTALL_FAILED_USER_RESTRICTED` verirse APK'yı
`adb push app-debug.apk /sdcard/Download/` ile kopyala, telefondan dosya yöneticisiyle kur.
Dev client'ı Metro'ya bağlamak: `adb reverse tcp:8081 tcp:8081`, uygulamada `http://127.0.0.1:8081`.

**Metro + Gradle birlikte çalışmaz:** Metro açıkken Gradle `android/` altına binlerce
dosya yazınca Metro'nun dosya izleyicisi kilitlenir (CPU %100, `/status` yanıt vermez,
telefonda beyaz ekran). Native derlemeden önce Metro'yu durdur, bitince yeniden başlat.
Metro'yu yoklamak için PowerShell `Invoke-WebRequest` değil `curl.exe` kullan; o
yanıtı beklerken takılıyor ve Metro'yu ölü gösteriyor.

## Fazlar

0 Kurulum · 1 Görev CRUD + SQLite · 2 Durum makinesi + gün sonu · 3 Bildirimler ·
4 Tatlı arayüz · 5 Tekrarlayan görevler + geçmiş · 6 Widget, özet, yedek, yayın.
Kabul kriterleri PLAN.md'de. **Her faz sonunda dur**: yapılanı, nasıl test
edileceğini ve kabul kriterlerinin durumunu özetle, onay bekle. Faz sonunda
`faz-N: <konu>` commit'i atılır.
