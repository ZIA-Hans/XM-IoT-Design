const path = require('path');
const fs = require('fs');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// 复用rollup的组件发现逻辑
const componentNames = fs
    // 获取所有文件夹及文件
    .readdirSync('./src', { withFileTypes: true })
    // 筛选出所有文件夹
    .filter((p) => p.isDirectory())
    // 数据预处理
    .map((p) => ({
        path: `${p.name}/index`,
        name: p.name,
    }))
    // 带上package/src/index.ts
    .concat({ path: 'index', name: 'index' });

// 生成webpack入口配置
const generateEntries = () => {
  return componentNames.reduce((result, p) => {
    if (p.name === 'index') {
      result[p.path] = `./src/index.ts`;
    } else {
      // 检查是否存在 .tsx 文件
      const tsxPath = `./src/${p.name}/index.tsx`;
      const tsPath = `./src/${p.name}/index.ts`;

      if (fs.existsSync(tsxPath)) {
        result[p.path] = tsxPath;
      } else if (fs.existsSync(tsPath)) {
        result[p.path] = tsPath;
      } else {
        // 跳过不存在的文件
        console.warn(`Warning: Neither ${tsxPath} nor ${tsPath} exists, skipping...`);
      }
    }
    return result;
  }, {});
};

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';
  
  return {
    entry: isProduction ? generateEntries() : './example/web.tsx',
    experiments: isProduction ? {
      outputModule: true,
    } : {},
    output: {
      path: path.resolve(__dirname, 'dist/web'),
      filename: isProduction ? '[name].js' : '[name].js',
      ...(isProduction ? {
        library: {
          type: 'module',
        },
      } : {}),
      clean: true,
    },
    resolve: {
      alias: {
        'react-native$': 'react-native-web',
        '@': path.resolve(__dirname, 'src'),
      },
      extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
    },
    module: {
      rules: [
        {
          test: /\.(ts|tsx)$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { modules: false }],
                '@babel/preset-react',
                '@babel/preset-typescript',
              ],
            },
          },
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader'],
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      ...(isProduction ? [] : [
        new HtmlWebpackPlugin({
          template: './public/index.html',
          inject: true,
        }),
      ]),
    ],
    externals: isProduction ? {
      react: 'react',
      'react-dom': 'react-dom',
    } : {},
    devServer: {
      port: 3001,
      hot: true,
      open: true,
      historyApiFallback: true,
    },
    devtool: isProduction ? 'source-map' : 'eval-source-map',
  };
};