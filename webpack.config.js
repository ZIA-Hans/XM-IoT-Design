const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';
  
  return {
    entry: isProduction ? './src/index.ts' : './example/web.tsx',
    output: {
      path: path.resolve(__dirname, 'dist/web'),
      filename: isProduction ? '[name].[contenthash].js' : '[name].js',
      library: 'IotCrossUI',
      libraryTarget: 'umd',
      clean: true,
    },
    resolve: {
      alias: {
        'react-native$': 'react-native-web',
        '@': path.resolve(__dirname, 'src'),

      },
      extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
      fallback: {
        // 为Node.js模块提供浏览器兼容的polyfill或禁用
        'path': false,
        'fs': false,
        'crypto': false,
      },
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
                '@babel/preset-env',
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
      // 忽略React Native专用模块，避免构建错误
      new webpack.IgnorePlugin({
        resourceRegExp: /^@react-native-async-storage\/async-storage$/,
      }),
      new webpack.IgnorePlugin({
        resourceRegExp: /^react-native-safe-area-context$/,
      }),
      new webpack.IgnorePlugin({
        resourceRegExp: /^react-native-share$/,
      }),
      new webpack.IgnorePlugin({
        resourceRegExp: /^expo-haptics$/,
      }),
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