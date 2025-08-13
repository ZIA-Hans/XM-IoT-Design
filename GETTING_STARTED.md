# 快速入门指南

本指南将帮助您快速上手 IoT Cross UI 跨端组件库。

## 🚀 5分钟快速体验

### 1. 克隆并安装

```bash
git clone https://github.com/your-username/iot-cross-ui.git
cd iot-cross-ui
npm install
```

### 2. 启动示例应用

```bash
# Web端示例 (推荐先试这个)
npm run dev:web

# React Native端示例
npm run dev:rn
```

### 3. 查看效果

- **Web端**: 自动打开 http://localhost:3001
- **RN端**: 使用Expo Go或模拟器查看

## 📱 在现有项目中使用

### React 项目

1. **安装依赖**
```bash
npm install iot-cross-ui react-native-web
```

2. **配置Webpack**
```javascript
// webpack.config.js
module.exports = {
  resolve: {
    alias: {
      'react-native$': 'react-native-web',
    },
    extensions: ['.web.js', '.js', '.web.ts', '.ts', '.web.tsx', '.tsx']
  }
};
```

3. **使用组件**
```jsx
import React from 'react';
import { ThemeProvider, Button, Text, View } from 'iot-cross-ui';

function App() {
  return (
    <ThemeProvider>
      <View padding="lg">
        <Text variant="h1">Hello IoT Cross UI</Text>
        <Button 
          title="点击我" 
          onPress={() => alert('Hello!')} 
          variant="primary" 
        />
      </View>
    </ThemeProvider>
  );
}
```

### React Native 项目

1. **安装依赖**
```bash
npm install iot-cross-ui @react-native-async-storage/async-storage
```

2. **使用组件**
```jsx
import React from 'react';
import { ThemeProvider, Button, Text, View } from 'iot-cross-ui';

const App = () => {
  return (
    <ThemeProvider>
      <View padding="lg" style={{ flex: 1, justifyContent: 'center' }}>
        <Text variant="h1">Hello IoT Cross UI</Text>
        <Button 
          title="点击我" 
          onPress={() => console.log('Hello!')} 
          variant="primary" 
        />
      </View>
    </ThemeProvider>
  );
};
```

## 🎨 主题定制

### 使用内置主题

```jsx
import { ThemeProvider, darkTheme } from 'iot-cross-ui';

<ThemeProvider theme={darkTheme}>
  {/* 你的应用 */}
</ThemeProvider>
```

### 创建自定义主题

```jsx
import { ThemeProvider, createTheme } from 'iot-cross-ui';

const myTheme = createTheme({
  colors: {
    primary: '#FF6B35',
    secondary: '#F7931E',
  },
  spacing: {
    lg: 32,
  }
});

<ThemeProvider theme={myTheme}>
  {/* 你的应用 */}
</ThemeProvider>
```

## 🧩 常用组件示例

### 按钮组合

```jsx
<View style={{ gap: 16 }}>
  <Button title="主要按钮" variant="primary" onPress={() => {}} />
  <Button title="次要按钮" variant="secondary" onPress={() => {}} />
  <Button title="成功按钮" variant="success" onPress={() => {}} />
  <Button title="禁用按钮" disabled onPress={() => {}} />
  <Button title="加载中" loading onPress={() => {}} />
</View>
```

### 表单示例

```jsx
const [name, setName] = useState('');
const [email, setEmail] = useState('');

<Card>
  <Text variant="h3">用户信息</Text>
  <Input
    label="姓名"
    value={name}
    onChangeText={setName}
    placeholder="请输入姓名"
  />
  <Input
    label="邮箱"
    value={email}
    onChangeText={setEmail}
    placeholder="请输入邮箱"
    keyboardType="email-address"
  />
  <Button 
    title="提交" 
    onPress={() => console.log({ name, email })}
    fullWidth 
  />
</Card>
```

### 响应式布局

```jsx
import { useBreakpoint } from 'iot-cross-ui';

const MyComponent = () => {
  const { isMd, isLg } = useBreakpoint();
  
  return (
    <View style={{
      flexDirection: isMd ? 'row' : 'column',
      padding: isLg ? 32 : 16
    }}>
      {/* 内容 */}
    </View>
  );
};
```

## 🔧 平台相关功能

### 平台检测

```jsx
import { platformUtils } from 'iot-cross-ui';

if (platformUtils.isWeb) {
  // Web端特有逻辑
} else if (platformUtils.isIOS) {
  // iOS特有逻辑
} else if (platformUtils.isAndroid) {
  // Android特有逻辑
}
```

### 跨平台分享

```jsx
import { share } from 'iot-cross-ui';

const handleShare = async () => {
  const success = await share({
    title: '分享标题',
    message: '分享内容',
    url: 'https://example.com'
  });
  
  if (success) {
    console.log('分享成功');
  }
};
```

## 🚧 开发模式

### 实时预览

```bash
# 同时启动Web和RN开发服务
npm run dev

# 仅Web端
npm run dev:web

# 仅RN端  
npm run dev:rn
```

### 测试

```bash
# 运行测试
npm test

# 覆盖率报告
npm test -- --coverage
```

### 构建

```bash
# 构建生产版本
npm run build

# 仅构建Web端
npm run build:web

# 仅构建RN端
npm run build:rn
```

## 📚 更多资源

- [API文档](./README.md#组件)
- [主题系统](./README.md#主题定制)
- [贡献指南](./CONTRIBUTING.md)
- [更新日志](./CHANGELOG.md)

## ❓ 常见问题

### Q: 为什么某些样式在Web端不生效？
A: 部分React Native样式在Web端不支持，请使用`Platform.select()`进行平台特定处理。

### Q: 如何处理平台差异？
A: 使用组件库提供的`platformUtils`进行平台检测，或使用`Platform.select()`。

### Q: 可以自定义组件样式吗？
A: 所有组件都支持`style`属性，您可以传入自定义样式进行覆盖。

## 🆘 获得帮助

- 📖 查看[README文档](./README.md)
- 🐛 [提交问题](https://github.com/your-username/iot-cross-ui/issues)
- 💬 [讨论区](https://github.com/your-username/iot-cross-ui/discussions)

---

祝您使用愉快！🎉