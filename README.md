# IoT Cross UI - MVP版本

一个支持React和React Native的跨端Button组件库。

## ✨ 特性

- 🚀 **跨端支持**: 一套代码同时支持React和React Native
- 🎨 **多种样式**: 支持primary、secondary、success、warning、error等变体
- 📱 **响应式设计**: 支持小、中、大三种尺寸
- ♿ **无障碍访问**: 内置accessibility支持
- 🎯 **TypeScript**: 完整的TypeScript类型支持
- 🔧 **易于使用**: 简单的API设计

## 📦 安装

```bash
npm install iot-cross-ui
# or
yarn add iot-cross-ui
```

## 🚀 快速开始

### React Native

```tsx
import React from 'react';
import { View } from 'react-native';
import { Button } from 'iot-cross-ui';

export default function App() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <Button
        title="点击我"
        onPress={() => alert('按钮被点击了!')}
        variant="primary"
      />
    </View>
  );
}
```

### React Web

```tsx
import React from 'react';
import { Button } from 'iot-cross-ui';

export default function App() {
  return (
    <div style={{ padding: '20px' }}>
      <Button
        title="点击我"
        onPress={() => alert('按钮被点击了!')}
        variant="primary"
      />
    </div>
  );
}
```

## 📖 API 文档

### Button 组件

#### Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `title` | `string` | - | 按钮文本 |
| `onPress` | `() => void` | - | 点击回调函数 |
| `variant` | `'primary' \| 'secondary' \| 'success' \| 'warning' \| 'error'` | `'primary'` | 按钮变体 |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | 按钮尺寸 |
| `disabled` | `boolean` | `false` | 是否禁用 |
| `loading` | `boolean` | `false` | 是否显示加载状态 |
| `fullWidth` | `boolean` | `false` | 是否全宽显示 |
| `icon` | `React.ReactNode` | - | 图标组件 |
| `style` | `ViewStyle` | - | 自定义样式 |
| `testID` | `string` | - | 测试ID |

#### 示例

```tsx
import { Button } from 'iot-cross-ui';

// 基础用法
<Button title="确认" onPress={() => {}} />

// 不同变体
<Button title="Primary" variant="primary" onPress={() => {}} />
<Button title="Success" variant="success" onPress={() => {}} />
<Button title="Warning" variant="warning" onPress={() => {}} />
<Button title="Error" variant="error" onPress={() => {}} />

// 不同尺寸
<Button title="Small" size="small" onPress={() => {}} />
<Button title="Medium" size="medium" onPress={() => {}} />
<Button title="Large" size="large" onPress={() => {}} />

// 特殊状态
<Button title="Loading..." loading={true} onPress={() => {}} />
<Button title="Disabled" disabled={true} onPress={() => {}} />
<Button title="Full Width" fullWidth={true} onPress={() => {}} />
```

## 🛠️ 开发

### 环境要求

- Node.js >= 16
- React >= 16.8.0
- React Native >= 0.60.0 (for React Native projects)

### 本地开发

```bash
# 克隆仓库
git clone https://github.com/your-username/iot-cross-ui.git

# 安装依赖
cd iot-cross-ui
npm install

# 启动开发环境
npm run dev
```

### 构建

```bash
# 构建所有平台的库文件
npm run build

# 单独构建Web版本 (Rollup)
npm run build:web

# 单独构建React Native版本
npm run build:rn

# 生成TypeScript类型声明
npm run build:types

# 类型检查
npm run type-check

# 代码检查
npm run lint
```

## 🎯 MVP版本说明

这是IoT Cross UI的最小可行产品（MVP）版本，专注于验证跨端Button组件的可行性。

### 包含功能

- ✅ Button组件
- ✅ 跨端支持（React + React Native）
- ✅ 多种样式变体
- ✅ 响应式尺寸
- ✅ 加载和禁用状态
- ✅ TypeScript支持

### MVP版本特点

- 🚀 **极简架构** - 只保留核心Button组件
- 📦 **无测试依赖** - 为了减少复杂性，暂时移除了单元测试
- ⚡ **快速验证** - 专注于功能验证而非完整的测试覆盖
- 🔧 **Rollup构建** - 使用Rollup进行Web端生产构建，生成优化的多种格式bundle

### 构建产物

Web端构建支持按需加载，自动生成优化的ES模块：
- **主入口** (`dist/web/index.js`) - 全量导出入口 (~129B)
- **Button组件** (`dist/web/Button/index.js`) - Button组件完整代码 (~6.6KB)

### 使用方式

**全量导入**
```tsx
import { Button } from 'iot-cross-ui';
```

**按需导入（推荐）**
```tsx
import { Button } from 'iot-cross-ui/Button';
```

### 计划功能（完整版本）

- 🔄 更多UI组件（Input、Text、Card、View等）
- 🔄 主题系统
- 🔄 完整的单元测试覆盖
- 🔄 国际化支持
- 🔄 动画效果
- 🔄 更多自定义选项

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 📞 联系

如果有任何问题或建议，请通过以下方式联系：

- GitHub Issues: [提交问题](https://github.com/your-username/iot-cross-ui/issues)
- Email: your-email@example.com