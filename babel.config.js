module.exports = {
  presets: [
    '@babel/preset-env',
    '@babel/preset-react',
    '@babel/preset-typescript',
  ],
  plugins: [
    // 根据环境添加不同的插件
  ],
  env: {
    development: {
      plugins: [
        // 开发环境插件
      ],
    },
    production: {
      plugins: [
        // 生产环境插件
      ],
    },
  },
};