module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo, react-native-worklets eklentisini kendisi ekler.
    presets: ['babel-preset-expo'],
    // Drizzle migration dosyaları (.sql) metin olarak paketlenir.
    plugins: [['inline-import', { extensions: ['.sql'] }]],
  };
};
