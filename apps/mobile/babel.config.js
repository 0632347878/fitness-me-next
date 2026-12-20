// Same preset Expo/Metro uses by default. The file exists so Jest (jest-expo
// platform projects) transforms Flow/TS sources in node_modules the same way.
module.exports = function (api) {
  api.cache(true);
  return { presets: ["babel-preset-expo"] };
};
