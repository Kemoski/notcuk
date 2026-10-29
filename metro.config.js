const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
// Drizzle migration dosyaları için.
config.resolver.sourceExts.push('sql');

module.exports = config;
