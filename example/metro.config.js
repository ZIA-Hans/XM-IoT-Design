const { getDefaultConfig } = require('metro-config');
const path = require('path');

module.exports = (async () => {
  const defaultConfig = await getDefaultConfig(__dirname);
  
  return {
    ...defaultConfig,
    projectRoot: __dirname,
    watchFolders: [
      path.resolve(__dirname, '..'), // 监听父目录以支持src目录
    ],
    resolver: {
      ...defaultConfig.resolver,
      alias: {
        '@': path.resolve(__dirname, '../src'),
      },
      sourceExts: [...defaultConfig.resolver.sourceExts, 'ts', 'tsx'],
    },
    transformer: {
      ...defaultConfig.transformer,
      babelTransformerPath: require.resolve('metro-react-native-babel-transformer'),
    },
  };
})();