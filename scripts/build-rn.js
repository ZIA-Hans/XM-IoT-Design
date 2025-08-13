const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 开始构建React Native端产物...');

try {
  // 确保输出目录存在
  const outputDir = path.resolve(__dirname, '../dist/react-native');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // 使用TypeScript编译器直接编译React Native端代码  
  const tscCommand = 'npx tsc --project tsconfig.rn.json';
  
  console.log('📦 编译TypeScript文件...');
  execSync(tscCommand, { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });

  // 复制package.json到输出目录
  const packageJson = {
    name: 'iot-cross-ui-rn',
    main: 'index.js',
    types: 'index.d.ts',
  };
  
  fs.writeFileSync(
    path.join(outputDir, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );

  console.log('✅ React Native端构建完成!');
  console.log(`📁 输出目录: ${outputDir}`);

} catch (error) {
  console.error('❌ React Native端构建失败:', error.message);
  process.exit(1);
}