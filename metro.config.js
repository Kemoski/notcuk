const path = require('path');

const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Drizzle migration dosyaları için.
config.resolver.sourceExts.push('sql');

// Native derleme çıktıları (android/, ios/) JS paketine girmez; Gradle oraya
// binlerce dosya yazarken Metro'nun dosya izleyicisini tıkamasın.
const escape = (p) => p.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&');
const nativeDirs = ['android', 'ios'].map(
  (dir) => new RegExp(`^${escape(path.join(__dirname, dir))}[\\\\/].*`),
);
const existing = config.resolver.blockList;
config.resolver.blockList = [
  ...(Array.isArray(existing) ? existing : existing ? [existing] : []),
  ...nativeDirs,
];

module.exports = config;
