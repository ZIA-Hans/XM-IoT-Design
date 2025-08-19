module.exports = {
  presets: [
    ['@babel/preset-env', {
      targets: {
        web: {
          browsers: ['last 2 versions', '> 1%', 'not dead']
        },
        node: 'current'
      },
      modules: false // 保持ES模块以便webpack处理
    }],
    '@babel/preset-react',
    '@babel/preset-typescript',
  ],
  plugins: [
    // 可以在这里添加其他babel插件
  ],
  env: {
    test: {
      presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        '@babel/preset-react',
        '@babel/preset-typescript',
      ],
    },
  },
};