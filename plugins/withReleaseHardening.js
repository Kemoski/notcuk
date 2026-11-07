const fs = require('fs');
const path = require('path');

const { withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');

/**
 * Release sürümü için güvenlik sıkılaştırmaları (android/ her prebuild'de
 * yeniden üretildiği için burada tutulur):
 *
 * 1. İmza: anahtar bilgileri repoda değil, ~/.gradle/gradle.properties içinde
 *    (NOTCUK_RELEASE_*). Bu bilgiler yoksa (ör. repoyu klonlayan biri) release
 *    yine debug anahtarıyla derlenir; böylece proje herkeste derlenir ama
 *    yalnızca anahtar sahibi "güncelleme" üretebilir.
 * 2. İzinler: uygulama tamamen çevrimdışıdır. Release'ten INTERNET ve
 *    SYSTEM_ALERT_WINDOW çıkarılır (debug/dev client Metro'ya bağlanmak için
 *    bunlara ihtiyaç duyar, o yüzden yalnızca src/release'te).
 */

const SIGNING_PROPS = [
  'NOTCUK_RELEASE_STORE_FILE',
  'NOTCUK_RELEASE_STORE_PASSWORD',
  'NOTCUK_RELEASE_KEY_ALIAS',
  'NOTCUK_RELEASE_KEY_PASSWORD',
];

const RELEASE_SIGNING = `
        release {
            if (project.hasProperty('NOTCUK_RELEASE_STORE_FILE')) {
                storeFile file(NOTCUK_RELEASE_STORE_FILE)
                storePassword NOTCUK_RELEASE_STORE_PASSWORD
                keyAlias NOTCUK_RELEASE_KEY_ALIAS
                keyPassword NOTCUK_RELEASE_KEY_PASSWORD
            }
        }`;

function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes('NOTCUK_RELEASE_STORE_FILE')) return cfg;

    // signingConfigs { debug { ... } } bloğunun sonuna release imzasını ekle.
    gradle = gradle.replace(/(signingConfigs\s*\{\s*debug\s*\{[^}]*\})/, `$1${RELEASE_SIGNING}`);
    // buildTypes.release içindeki debug imzasını koşullu hale getir.
    gradle = gradle.replace(
      /(release\s*\{[^{}]*?)signingConfig signingConfigs\.debug/,
      `$1signingConfig project.hasProperty('NOTCUK_RELEASE_STORE_FILE') ? signingConfigs.release : signingConfigs.debug`,
    );
    if (!gradle.includes('signingConfigs.release : signingConfigs.debug')) {
      throw new Error('withReleaseHardening: release signingConfig satırı bulunamadı');
    }
    cfg.modResults.contents = gradle;
    return cfg;
  });
}

const RELEASE_MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<!-- withReleaseHardening tarafından üretilir; elle düzenleme. -->
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <uses-permission android:name="android.permission.INTERNET" tools:node="remove" />
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" tools:node="remove" />
</manifest>
`;

function withReleaseManifest(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const dir = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'release');
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'AndroidManifest.xml'), RELEASE_MANIFEST);
      return cfg;
    },
  ]);
}

module.exports = function withReleaseHardening(config) {
  return withReleaseManifest(withReleaseSigning(config));
};
module.exports.SIGNING_PROPS = SIGNING_PROPS;
