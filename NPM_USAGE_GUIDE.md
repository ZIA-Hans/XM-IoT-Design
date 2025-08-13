# IoT Cross UI - NPM包使用指南

## 📦 NPM包结构

发布到NPM后，包的结构如下：

```
iot-cross-ui/
├── dist/
│   ├── web/                    # Web端构建产物
│   │   └── main.[hash].js      # UMD格式，可直接在浏览器使用
│   ├── react-native/           # React Native端构建产物
│   │   ├── components/         # 编译后的组件
│   │   ├── theme/             # 编译后的主题
│   │   ├── utils/             # 编译后的工具
│   │   ├── index.js           # RN端入口文件
│   │   └── package.json       # RN端package.json
│   └── types/                 # TypeScript类型声明
│       ├── components/
│       ├── theme/
│       ├── utils/
│       └── index.d.ts         # 主类型入口
├── package.json               # 包配置文件
└── README.md                  # 使用文档
```

## 🚀 发布到NPM

### 1. 发布前准备

```bash
# 1. 构建所有平台
npm run build

# 2. 运行测试
npm test

# 3. 检查包内容
npm pack --dry-run
```

### 2. 发布命令

```bash
# 首次发布
npm publish

# 更新版本发布
npm version patch  # 补丁版本 1.0.0 -> 1.0.1
npm version minor  # 次版本 1.0.0 -> 1.1.0  
npm version major  # 主版本 1.0.0 -> 2.0.0
npm publish
```

## 📱 使用者如何引入

### 1. Web端项目使用

#### React项目 (Vite/CRA/Next.js等)

```bash
# 安装
npm install iot-cross-ui
# 或
yarn add iot-cross-ui
```

```tsx
// App.tsx
import React, { useState } from 'react';
import { 
  ThemeProvider, 
  defaultTheme, 
  darkTheme,
  Button, 
  Text, 
  View, 
  Card,
  Input
} from 'iot-cross-ui';

function App() {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : defaultTheme;

  return (
    <ThemeProvider theme={theme}>
      <div style={{ padding: 20 }}>
        <Card elevation={2} padding="lg">
          <Text variant="h1">IoT Cross UI</Text>
          <Button 
            title="切换主题"
            onPress={() => setIsDark(!isDark)}
            variant="primary"
          />
        </Card>
      </div>
    </ThemeProvider>
  );
}

export default App;
```

#### 在Webpack项目中使用

```javascript
// webpack.config.js
module.exports = {
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
    },
    extensions: ['.web.js', '.js', '.ts', '.tsx'],
  },
  // ... 其他配置
};
```

#### 在Vite项目中使用

```javascript
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'react-native': 'react-native-web',
    },
  },
  define: {
    global: 'globalThis',
  },
});
```

### 2. React Native项目使用

#### 标准RN项目

```bash
# 安装
npm install iot-cross-ui
# 或
yarn add iot-cross-ui
```

```tsx
// App.tsx
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native';
import { 
  ThemeProvider, 
  defaultTheme, 
  darkTheme,
  Button, 
  Text, 
  View, 
  Card 
} from 'iot-cross-ui';

const App = () => {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : defaultTheme;

  return (
    <ThemeProvider theme={theme}>
      <SafeAreaView style={{ flex: 1 }}>
        <View padding="lg" style={{ flex: 1, justifyContent: 'center' }}>
          <Card elevation={2} padding="lg">
            <Text variant="h1" style={{ textAlign: 'center' }}>
              IoT Cross UI
            </Text>
            <Button 
              title="切换主题"
              onPress={() => setIsDark(!isDark)}
              variant="primary"
              style={{ marginTop: 20 }}
            />
          </Card>
        </View>
      </SafeAreaView>
    </ThemeProvider>
  );
};

export default App;
```

#### Expo项目

```bash
# 安装
npx expo install iot-cross-ui
```

使用方式与标准RN项目相同。

## 🔧 Package.json配置解析

```json
{
  "name": "iot-cross-ui",
  "version": "1.0.0",
  "description": "一套代码适配React和React Native的跨端组件库",
  
  // 关键配置：不同环境的入口文件
  "main": "dist/react-native/index.js",        // Node.js/RN默认入口
  "module": "dist/web/index.js",               // ES模块入口（Web端）
  "types": "dist/types/index.d.ts",            // TypeScript类型入口
  
  // 现代化的条件导出（推荐）
  "exports": {
    ".": {
      "react-native": "./dist/react-native/index.js",  // RN环境
      "default": "./dist/web/index.js"                 // 其他环境（Web）
    }
  },
  
  // 发布到NPM的文件
  "files": [
    "dist/",
    "src/",
    "README.md"
  ],
  
  // 同伴依赖（使用者需要安装）
  "peerDependencies": {
    "react": ">=16.8.0",
    "react-native": ">=0.60.0"
  },
  
  // 核心依赖（自动安装）
  "dependencies": {
    "react-native-web": "^0.19.9"
  }
}
```

## 🎯 自动平台检测原理

### 1. 构建时检测

```javascript
// 打包工具会根据环境选择对应的入口文件

// Web端项目 -> 使用 dist/web/index.js
// RN端项目 -> 使用 dist/react-native/index.js
```

### 2. 运行时检测

```typescript
// src/utils/platform.ts
import { Platform } from 'react-native';

export const platformUtils = {
  isWeb: Platform.OS === 'web',      // react-native-web会设置为'web'
  isIOS: Platform.OS === 'ios',      // 真实iOS设备
  isAndroid: Platform.OS === 'android', // 真实Android设备
  current: Platform.OS
};
```

### 3. 样式适配

```typescript
// 组件内部自动处理平台差异
const styles = platformUtils.isWeb ? {
  // Web专用样式
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  outline: 'none',
  transition: 'all 0.2s ease'
} : {
  // RN专用样式  
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  elevation: 3
};
```

## 📋 使用者导入方式

### 完整导入（推荐）

```tsx
import { 
  // 组件
  Button, 
  Text, 
  View, 
  Card, 
  Input,
  
  // 主题
  ThemeProvider, 
  useTheme,
  defaultTheme, 
  darkTheme,
  
  // 工具
  platformUtils,
  platformSelect,
  
  // 类型
  type Theme,
  type ButtonProps,
  type TextProps
} from 'iot-cross-ui';
```

### 按需导入

```tsx
// 组件
import { Button } from 'iot-cross-ui';
import { Text } from 'iot-cross-ui';

// 主题
import { ThemeProvider, defaultTheme } from 'iot-cross-ui';

// 工具
import { platformUtils } from 'iot-cross-ui';
```

### 命名空间导入

```tsx
import * as IoTUI from 'iot-cross-ui';

// 使用
<IoTUI.ThemeProvider theme={IoTUI.defaultTheme}>
  <IoTUI.Button title="按钮" onPress={() => {}} />
</IoTUI.ThemeProvider>
```

## 🔍 类型支持

### TypeScript用户

```tsx
import { ButtonProps, Theme } from 'iot-cross-ui';

// 扩展组件属性
interface CustomButtonProps extends ButtonProps {
  customProp?: string;
}

// 自定义主题类型
const customTheme: Theme = {
  // 完整类型提示和检查
  colors: { ... },
  spacing: { ... },
  // ...
};
```

### JavaScript用户

```jsx
// 仍然可以正常使用，但没有类型提示
import { Button, Text } from 'iot-cross-ui';

function App() {
  return (
    <Button title="按钮" onPress={() => {}} />
  );
}
```

## 🚨 常见问题和解决方案

### 1. Web端样式问题

**问题**: 在某些Web框架中样式不生效

**解决方案**:
```javascript
// 确保Webpack配置包含react-native-web别名
module.exports = {
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
    }
  }
};
```

### 2. RN端找不到模块

**问题**: `Unable to resolve module iot-cross-ui`

**解决方案**:
```bash
# 清除缓存
npx react-native start --reset-cache
# 或
rm -rf node_modules && npm install
```

### 3. TypeScript类型错误

**问题**: 找不到类型声明

**解决方案**:
```json
// tsconfig.json
{
  "compilerOptions": {
    "moduleResolution": "node",
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true
  }
}
```

### 4. Metro配置问题（RN）

**问题**: Metro无法解析模块

**解决方案**:
```javascript
// metro.config.js
module.exports = {
  resolver: {
    sourceExts: ['js', 'ts', 'tsx', 'jsx'],
  },
};
```

## 📊 性能优化

### 1. 按需加载（高级用法）

```tsx
// 如果包太大，可以考虑按组件拆分导入
import Button from 'iot-cross-ui/dist/components/Button';
import Text from 'iot-cross-ui/dist/components/Text';
```

### 2. Tree Shaking

现代打包工具会自动进行tree shaking，只打包使用的组件。

## 🔗 版本兼容性

| iot-cross-ui | React | React Native | Node.js |
|--------------|-------|--------------|---------|
| 1.x.x        | >=16.8.0 | >=0.60.0 | >=14.0.0 |

## 📝 升级指南

### 从0.x.x到1.x.x

```bash
# 1. 更新包
npm update iot-cross-ui

# 2. 检查breaking changes
# 查看CHANGELOG.md

# 3. 更新导入（如果有变化）
// 旧版本
import { Button } from 'iot-cross-ui/components';

// 新版本  
import { Button } from 'iot-cross-ui';
```

---

这份指南涵盖了NPM包发布后，Web端和React Native端用户的所有使用场景和可能遇到的问题。