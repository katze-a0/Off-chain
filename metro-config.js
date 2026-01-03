const { getDefaultConfig } = require("expo/metro-config");

module.exports = (() => {
  const config = getDefaultConfig(__dirname);

  const { transformer, resolver } = config;

  config.transformer = {
    ...transformer,
    // CRITICAL: Must use "/expo" suffix with Expo projects
    babelTransformerPath: require.resolve("react-native-svg-transformer/expo"),
  };
  config.resolver = {
    ...resolver,
    // 1. Tell Metro to NOT treat SVG as a standard image asset
    assetExts: resolver.assetExts.filter((ext) => ext !== "svg"),
    // 2. Tell Metro to treat SVG as a source file (importable module)
    sourceExts: [...resolver.sourceExts, "svg"],
  };

  return config;
})();
