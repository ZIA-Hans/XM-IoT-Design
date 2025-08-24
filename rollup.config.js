const { defineConfig } = require('rollup');
const resolve = require('@rollup/plugin-node-resolve');
const commonjs = require('@rollup/plugin-commonjs');
const typescript = require('@rollup/plugin-typescript');
const babel = require('@rollup/plugin-babel');
const alias = require('@rollup/plugin-alias');
const peerDepsExternal = require('rollup-plugin-peer-deps-external');
const fs = require('fs');
const path = require('path');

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

module.exports = defineConfig([
    // ES Module build
    {
        input: componentNames.reduce((result, p) => {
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
        }, {}),
        output: {
            dir: 'dist/web',
            format: 'es',
            entryFileNames: '[name].js',
            sourcemap: true,
        },
        plugins: [
            // 首先处理别名转换，确保 react-native 被转换为 react-native-web
            alias({
                entries: [
                    { find: /^react-native$/, replacement: 'react-native-web' }
                ]
            }),
            resolve({
                browser: true, // 优先使用browser字段
                preferBuiltins: false,
            }),
            commonjs(),
            typescript({
                tsconfig: './tsconfig.json',
                declaration: false, // 类型声明由单独的tsc处理
                declarationMap: false,
                sourceMap: true,
            }),
            babel({
                exclude: 'node_modules/**',
                babelHelpers: 'bundled',
                presets: [
                    ['@babel/preset-env', {
                        modules: false,
                        targets: {
                            browsers: ['> 1%', 'last 2 versions', 'not ie <= 8']
                        }
                    }],
                    '@babel/preset-react',
                    '@babel/preset-typescript',
                ],
                extensions: ['.js', '.jsx', '.ts', '.tsx'],
            }),
        ],
        external: (id) => {
            // React相关依赖由消费项目提供
            if (id === 'react' || id === 'react-dom') {
                return true;
            }
            // react-native-web现在是peerDependency，由消费项目提供
            if (id === 'react-native-web' || id.startsWith('react-native-web/')) {
                return true;
            }
            // react-native应该被alias转换，但如果没转换成功则external
            if (id === 'react-native' || id.startsWith('react-native/')) {
                return true;
            }
            return false;
        },
    },
    // CommonJS build
    //   {
    //     input: 'src/index.ts',
    //     output: {
    //       file: 'dist/web/index.cjs.js',
    //       format: 'cjs',
    //       sourcemap: true,
    //     },
    //     plugins: [
    //       peerDepsExternal(),
    //       resolve({
    //         browser: true,
    //         preferBuiltins: false,
    //       }),
    //       commonjs(),
    //       typescript({
    //         tsconfig: './tsconfig.json',
    //         declaration: false,
    //         declarationMap: false,
    //         sourceMap: true,
    //       }),
    //       babel({
    //         exclude: 'node_modules/**',
    //         babelHelpers: 'bundled',
    //         presets: [
    //           ['@babel/preset-env', { 
    //             modules: false, // Rollup需要保持ES6模块语法
    //             targets: {
    //               node: '14'
    //             }
    //           }],
    //           '@babel/preset-react',
    //           '@babel/preset-typescript',
    //         ],
    //         extensions: ['.js', '.jsx', '.ts', '.tsx'],
    //       }),
    //     ],
    //     external: [
    //       'react',
    //       'react-dom', 
    //       'react-native',
    //       'react-native-web',
    //     ],
    //   },
    //   // UMD build for browser
    //   {
    //     input: 'src/index.ts',
    //     output: {
    //       file: 'dist/web/index.umd.js',
    //       format: 'umd',
    //       name: 'IotCrossUI',
    //       sourcemap: true,
    //       globals: {
    //         'react': 'React',
    //         'react-dom': 'ReactDOM',
    //         'react-native': 'ReactNative',
    //         'react-native-web': 'ReactNativeWeb',
    //       },
    //     },
    //     plugins: [
    //       resolve({
    //         browser: true,
    //         preferBuiltins: false,
    //       }),
    //       commonjs(),
    //       typescript({
    //         tsconfig: './tsconfig.json',
    //         declaration: false,
    //         declarationMap: false,
    //         sourceMap: true,
    //       }),
    //       babel({
    //         exclude: 'node_modules/**',
    //         babelHelpers: 'bundled',
    //         presets: [
    //           ['@babel/preset-env', { 
    //             modules: false,
    //             targets: {
    //               browsers: ['> 1%', 'last 2 versions', 'not ie <= 8']
    //             }
    //           }],
    //           '@babel/preset-react',
    //           '@babel/preset-typescript',
    //         ],
    //         extensions: ['.js', '.jsx', '.ts', '.tsx'],
    //       }),
    //     ],
    //     external: [
    //       'react',
    //       'react-dom',
    //       'react-native',
    //       'react-native-web',
    //     ],
    //   },
]);
