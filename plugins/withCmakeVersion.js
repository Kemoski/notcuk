const { withAppBuildGradle } = require('expo/config-plugins');

// Android SDK'nın varsayılan CMake 3.22.1 paketi ninja 1.10 ile gelir; o sürüm
// Windows'ta 260 karakterden uzun yolları açamıyor. Daha yeni CMake paketi
// uzun yolları destekleyen ninja içerir.
const CMAKE_VERSION = '3.31.6';

module.exports = function withCmakeVersion(config) {
  return withAppBuildGradle(config, (cfg) => {
    const gradle = cfg.modResults.contents;
    if (!gradle.includes(`version "${CMAKE_VERSION}"`)) {
      cfg.modResults.contents = gradle.replace(
        /\nandroid \{\n/,
        `\nandroid {\n    externalNativeBuild {\n        cmake {\n            version "${CMAKE_VERSION}"\n        }\n    }\n`,
      );
    }
    return cfg;
  });
};
