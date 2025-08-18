module.exports = function(api) {
  api.cache(true);

  const presets = [
    '@babel/preset-env',
    '@babel/preset-react',
    '@babel/preset-typescript',
  ];

  const plugins = [];

  const ignore = [
    '**/*.test.ts',
    '**/*.test.tsx',
    '**/__tests__/**',
    '**/__mocks__/**'
  ];

  return {
    presets,
    plugins,
    ignore,
  };
};
