# IoT Cross UI

一套代码适配React和React Native的跨端组件库

## 🚀 特性

- **🎯 真正跨端**: 一套代码同时支持Web和React Native，无需额外配置
- **📱 轻量高效**: 核心库仅31行代码，零外部依赖，打包体积极小
- **🎨 完整主题**: 内置浅色/深色主题，支持完全自定义
- **💪 TypeScript**: 完整的类型支持和智能提示
- **⚡ 开箱即用**: 无需复杂配置，安装即可使用
- **🔧 现代化**: 基于React Native Web + Webpack实现

## 📦 安装

```bash
npm install iot-cross-ui
# 或
yarn add iot-cross-ui
```

> **注意**: 本库已经内置了所有必要依赖，无需安装额外的第三方库

## 🎯 快速开始

### Web端使用

```tsx
import React, { useState } from 'react';
import { 
  ThemeProvider, 
  defaultTheme, 
  darkTheme, 
  Button, 
  Text, 
  View, 
  Card 
} from 'iot-cross-ui';

function App() {
  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : defaultTheme;

  return (
    <ThemeProvider theme={theme}>
      <View padding="lg" style={{ minHeight: '100vh' }}>
        <Card elevation={2} padding="lg">
          <Text variant="h1" style={{ textAlign: 'center' }}>
            IoT Cross UI
          </Text>
          <Text variant="body1" color="textSecondary" style={{ textAlign: 'center' }}>
            跨端组件库示例
          </Text>
          
          <Button 
            title={isDark ? '切换到浅色主题' : '切换到深色主题'}
            onPress={() => setIsDark(!isDark)}
            variant="primary"
            style={{ marginTop: 20 }}
          />
        </Card>
      </View>
    </ThemeProvider>
  );
}

export default App;
```

### React Native端使用

```tsx
import React, { useState } from 'react';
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
      <View padding="lg" style={{ flex: 1, justifyContent: 'center' }}>
        <Card elevation={2} padding="lg">
          <Text variant="h1" style={{ textAlign: 'center' }}>
            IoT Cross UI
          </Text>
          <Text variant="body1" color="textSecondary" style={{ textAlign: 'center' }}>
            跨端组件库示例
          </Text>
          
          <Button 
            title={isDark ? '切换到浅色主题' : '切换到深色主题'}
            onPress={() => setIsDark(!isDark)}
            variant="primary"
            style={{ marginTop: 20 }}
          />
        </Card>
      </View>
    </ThemeProvider>
  );
};

export default App;
```

## 🧩 组件API

### Button 按钮

支持多种变体、尺寸和状态的按钮组件

```tsx
<Button 
  title="按钮文字"
  onPress={() => {}}
  variant="primary"    // 'primary' | 'secondary' | 'success' | 'warning' | 'error'
  size="medium"        // 'small' | 'medium' | 'large'
  disabled={false}     // 禁用状态
  loading={false}      // 加载状态
  fullWidth={false}    // 全宽度
  icon={<Icon />}      // 图标
/>
```

### Text 文本

支持多种排版变体和颜色的文本组件

```tsx
<Text 
  variant="body1"      // 'h1' | 'h2' | 'h3' | 'body1' | 'body2' | 'caption'
  color="text"         // 主题颜色键名或自定义颜色值
  weight="regular"     // 'regular' | 'medium' | 'bold'
  style={{ textAlign: 'center' }}
>
  文本内容
</Text>
```

### View 视图容器

支持语义化间距和背景色的容器组件

```tsx
<View
  padding="md"         // 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  margin="sm"          // 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
  background="surface" // 主题颜色键名或自定义颜色值
  borderRadius="lg"    // 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
>
  {children}
</View>
```

### Card 卡片

支持阴影和边框的卡片容器

```tsx
<Card 
  variant="elevated"   // 'elevated' | 'outlined'
  elevation={2}        // 阴影高度 (仅Web端)
  padding="md"         // 内边距
>
  卡片内容
</Card>
```

### Input 输入框

支持标签、错误提示和多种变体的输入组件

```tsx
<Input
  label="用户名"           // 标签文本
  value={value}
  onChangeText={setValue}
  placeholder="请输入用户名"
  variant="outlined"      // 'outlined' | 'filled'
  size="medium"           // 'small' | 'medium' | 'large'
  error="用户名不能为空"    // 错误提示 (string) 或错误状态 (boolean)
  disabled={false}
  multiline={false}       // 多行输入
  secureTextEntry={false} // 密码输入
  keyboardType="default"  // 键盘类型
/>
```

## 🎨 主题系统

### 使用预设主题

```tsx
import { ThemeProvider, defaultTheme, darkTheme, useTheme } from 'iot-cross-ui';

// 在应用根部使用ThemeProvider
<ThemeProvider theme={darkTheme}>
  <App />
</ThemeProvider>

// 在组件中使用主题
function MyComponent() {
  const theme = useTheme();
  
  return (
    <View style={{ backgroundColor: theme.colors.background }}>
      <Text style={{ color: theme.colors.text }}>
        使用主题颜色
      </Text>
    </View>
  );
}
```

### 主题结构

```typescript
interface Theme {
  colors: {
    // 主要颜色
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
    
    // 背景颜色
    background: string;
    surface: string;
    
    // 文本颜色
    text: string;
    textSecondary: string;
    
    // 其他
    border: string;
    disabled: string;
    shadow: string;
    white: string;
  };
  spacing: {
    xs: 4, sm: 8, md: 16, lg: 24, xl: 32
  };
  borderRadius: {
    xs: 2, sm: 4, md: 8, lg: 12, xl: 16
  };
  typography: {
    h1: { fontSize: 32, fontWeight: 'bold' };
    h2: { fontSize: 28, fontWeight: 'bold' };
    h3: { fontSize: 24, fontWeight: 'bold' };
    body1: { fontSize: 16, fontWeight: 'normal' };
    body2: { fontSize: 14, fontWeight: 'normal' };
    caption: { fontSize: 12, fontWeight: 'normal' };
  };
}
```

### 自定义主题

```tsx
import { ThemeProvider, defaultTheme } from 'iot-cross-ui';

const customTheme = {
  ...defaultTheme,
  colors: {
    ...defaultTheme.colors,
    primary: '#FF6B35',
    secondary: '#F7931E',
  }
};

<ThemeProvider theme={customTheme}>
  <App />
</ThemeProvider>
```

## 🛠 工具函数

### 平台检测

简洁的平台检测工具，帮助您编写跨平台代码

```tsx
import { platformUtils, platformSelect } from 'iot-cross-ui';

// 检测当前平台
console.log(platformUtils.isWeb);     // true/false
console.log(platformUtils.isIOS);     // true/false  
console.log(platformUtils.isAndroid); // true/false
console.log(platformUtils.current);   // 'web' | 'ios' | 'android'

// 平台特定值选择
const styles = platformSelect({
  web: { cursor: 'pointer' },
  ios: { shadowOffset: { width: 0, height: 2 } },
  android: { elevation: 4 },
  default: { opacity: 0.8 }
});
```

## 🏗 库的工作原理

### 核心架构

IoT Cross UI基于以下核心技术实现真正的跨平台：

1. **React Native Web**: 将React Native组件转译为Web兼容的组件
2. **条件平台检测**: 运行时检测平台并应用对应样式
3. **统一API设计**: 所有组件都提供一致的API接口
4. **智能样式处理**: 自动处理平台特定的样式属性

### 构建系统

```
源码 (src/)
├── components/     # 跨平台组件
├── theme/         # 主题系统  
├── utils/         # 工具函数
└── types/         # 类型定义

构建产物 (dist/)
├── web/           # Web端构建产物 (通过Webpack)
├── react-native/  # RN端构建产物 (通过TypeScript)
└── types/         # 类型声明文件
```

### 跨平台实现原理

1. **统一组件接口**: 所有组件都基于React Native的API设计
2. **样式适配**: 使用条件判断处理平台特定样式
   ```tsx
   // 自动处理Web端专用样式
   const webStyles = platformUtils.isWeb ? {
     outline: 'none',
     transition: 'all 0.2s ease'
   } : {};
   ```
3. **构建时优化**: Webpack自动处理模块替换和代码分割

## ⚠️ 重要注意事项

### 1. 样式兼容性

- **Web专用样式**: `boxShadow`, `outline`, `transition`等仅在Web端生效
- **RN专用样式**: `elevation`, `shadowOffset`等仅在移动端生效
- **解决方案**: 库已自动处理这些差异，无需手动处理

### 2. 平台特定功能

```tsx
// ✅ 推荐：使用平台检测
if (platformUtils.isWeb) {
  // Web端特定逻辑
} else {
  // 移动端特定逻辑
}

// ❌ 不推荐：直接使用Platform.OS
import { Platform } from 'react-native';
if (Platform.OS === 'web') { ... }
```

### 3. 第三方依赖

- **避免**: 使用平台特定的第三方库
- **推荐**: 使用库提供的跨平台工具函数
- **原因**: 本库已移除所有外部依赖，保证轻量和稳定

### 4. 开发调试

```bash
# 开发时同时启动两端进行测试
npm run dev        # 同时启动Web和RN开发服务器
npm run dev:web    # 仅Web端 (http://localhost:3001)
npm run dev:rn     # 仅RN端

# 构建前测试
npm run build      # 构建所有平台
npm run test       # 运行测试
```

## 🎯 最佳实践

### 1. 组件使用

```tsx
// ✅ 推荐：使用语义化属性
<View padding="md" background="surface">
  <Text variant="h2" color="primary">标题</Text>
</View>

// ❌ 避免：直接写样式值
<View style={{ padding: 16, backgroundColor: '#F8F9FA' }}>
  <Text style={{ fontSize: 28, color: '#007AFF' }}>标题</Text>
</View>
```

### 2. 主题使用

```tsx
// ✅ 推荐：使用主题系统
const theme = useTheme();
<View style={{ backgroundColor: theme.colors.background }} />

// ✅ 推荐：使用组件的color属性
<Text color="primary">主色调文本</Text>

// ❌ 避免：硬编码颜色
<Text style={{ color: '#007AFF' }}>硬编码颜色</Text>
```

### 3. 响应式设计

```tsx
// ✅ 推荐：使用平台检测做响应式
const styles = {
  container: {
    padding: platformUtils.isWeb ? 24 : 16,
    maxWidth: platformUtils.isWeb ? 1200 : '100%',
  }
};
```

## 📱 实际项目集成

### 在现有React项目中使用

```tsx
// 1. 安装库
npm install iot-cross-ui

// 2. 在根组件包装ThemeProvider
import { ThemeProvider, defaultTheme } from 'iot-cross-ui';

function App() {
  return (
    <ThemeProvider theme={defaultTheme}>
      {/* 现有的应用内容 */}
    </ThemeProvider>
  );
}
```

### 在现有React Native项目中使用

```tsx
// 1. 安装库
npm install iot-cross-ui

// 2. 在App.tsx中使用
import { ThemeProvider, defaultTheme } from 'iot-cross-ui';

const App = () => {
  return (
    <ThemeProvider theme={defaultTheme}>
      {/* 现有的应用内容 */}
    </ThemeProvider>
  );
};
```

## 🔧 高级配置

### 自定义Webpack配置 (Web端)

如果需要自定义Web端构建，可以参考项目中的`webpack.config.js`:

```javascript
module.exports = {
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
    },
    extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js'],
  },
  // ... 其他配置
};
```

### TypeScript配置

确保`tsconfig.json`包含正确的类型：

```json
{
  "compilerOptions": {
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "jsx": "react-jsx"
  }
}
```

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. Fork本仓库
2. 创建特性分支: `git checkout -b feature/amazing-feature`
3. 提交更改: `git commit -m 'Add amazing feature'`
4. 推送到分支: `git push origin feature/amazing-feature`
5. 提交Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🔗 相关链接

- [React Native Web 官方文档](https://necolas.github.io/react-native-web/)
- [React Native 官方文档](https://reactnative.dev/)
- [React 官方文档](https://reactjs.org/)

---

**IoT Cross UI** - 让跨平台开发变得简单高效 🚀