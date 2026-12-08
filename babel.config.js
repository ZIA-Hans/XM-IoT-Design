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
    // 使用经典 JSX 转换，兼容 React 16.13（RN 0.63）没有 react/jsx-runtime 的情况
    ['@babel/preset-react', { runtime: 'classic' }],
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