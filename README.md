# IoT Cross UI - MVP版本

一个支持React和React Native的跨端Button组件库。

## ✨ 特性

- 🚀 **跨端支持**: 一套代码同时支持React和React Native
- 🎨 **多种样式**: 支持primary、secondary、success、warning、error等变体
- 📱 **响应式设计**: 支持小、中、大三种尺寸
- 🎠 **通用轮播**: Carousel组件支持自动播放、无缝循环、自定义指示器与箭头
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

## 🎠 Carousel 组件(通用轮播图)

一套代码同时支持 React 和 React Native 的通用轮播组件,设计目标是 **易用、易维护、拓展性好**。

### 基础用法

```tsx
import React from 'react';
import { View, Text } from 'react-native';
import { Carousel } from 'iot-cross-ui';

const banners = [
  { color: '#4C7DF0', title: '设备总览' },
  { color: '#3FB984', title: '能耗分析' },
  { color: '#F5A623', title: '告警中心' },
];

export default function App() {
  return (
    <Carousel
      data={banners}
      style={{ height: 180 }}
      renderItem={(item) => (
        <View style={{ flex: 1, backgroundColor: item.color, justifyContent: 'center', padding: 24 }}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: 'bold' }}>{item.title}</Text>
        </View>
      )}
    />
  );
}
```

不传任何配置时,组件就是一个可左右拖拽、带底部圆点指示器的轮播图。自动播放、无缝循环、切换箭头等均为可选能力:

```tsx
// 自动播放 + 无缝循环
<Carousel data={banners} renderItem={renderBanner} autoPlay autoPlayInterval={2500} loop />

// 显示左右切换箭头
<Carousel data={banners} renderItem={renderBanner} showArrows />
```

### Props

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `data` | `readonly T[]` | - | 轮播数据源 |
| `renderItem` | `(item: T, index: number) => ReactNode` | - | 渲染每一页内容 |
| `keyExtractor` | `(item: T, index: number) => string` | - | 自定义每一页的 key |
| `defaultIndex` | `number` | `0` | 非受控模式的初始页索引 |
| `index` | `number` | - | 受控模式的当前页索引 |
| `onChange` | `(index: number) => void` | - | 页面切换回调 |
| `loop` | `boolean` | `false` | 是否无缝循环(首尾克隆页) |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 滚动方向 |
| `autoPlay` | `boolean` | `false` | 是否自动播放(非 loop 时播放到末页后回到首页) |
| `autoPlayInterval` | `number` | `3000` | 自动播放间隔(毫秒) |
| `pauseOnHover` | `boolean` | `true` | 鼠标悬停时暂停自动播放(仅 Web 端生效) |
| `showsIndicator` | `boolean` | `true` | 是否显示默认圆点指示器 |
| `indicatorPosition` | `'top' \| 'bottom'` | `'bottom'` | 默认指示器位置 |
| `renderIndicator` | `(info: CarouselIndicatorInfo) => ReactNode` | - | 自定义指示器(替换默认圆点) |
| `dotStyle` | `ViewStyle` | - | 默认指示器圆点样式 |
| `activeDotStyle` | `ViewStyle` | - | 默认指示器激活圆点样式 |
| `indicatorContainerStyle` | `ViewStyle` | - | 默认指示器容器样式 |
| `showArrows` | `boolean` | `false` | 是否显示左右切换箭头 |
| `renderArrow` | `(info: CarouselArrowInfo) => ReactNode` | - | 自定义箭头(替换默认箭头) |
| `arrowStyle` | `ViewStyle` | - | 默认箭头样式 |
| `style` | `ViewStyle` | - | 容器样式(建议显式设置宽高,默认高度 200) |
| `contentContainerStyle` | `ViewStyle` | - | 滚动内容容器样式 |
| `itemContainerStyle` | `ViewStyle` | - | 每一页容器样式 |
| `testID` | `string` | - | 测试标识 |

### Ref 命令式 API

```tsx
import { useRef } from 'react';
import { Carousel, type CarouselRef } from 'iot-cross-ui';

const carouselRef = useRef<CarouselRef>(null);

<Carousel ref={carouselRef} data={banners} renderItem={renderBanner} />

carouselRef.current?.goTo(2);      // 跳转到第 3 页
carouselRef.current?.goNext();     // 下一页
carouselRef.current?.goPrev();     // 上一页
```

### 受控模式

```tsx
const [page, setPage] = useState(0);

<Carousel
  data={banners}
  renderItem={renderBanner}
  index={page}
  onChange={setPage}
  showArrows
/>

<Text>当前第 {page + 1} 屏</Text>
```

### 拓展性

- **替换任意内置部件**:`renderIndicator` / `renderArrow` 可以把默认圆点和箭头整体替换成自己的组件,回调参数里带有 `count`、`activeIndex`、`goTo` 等所需信息;
- **逐层样式覆盖**:`style`、`contentContainerStyle`、`itemContainerStyle`、`dotStyle` / `activeDotStyle`、`arrowStyle` 分别覆盖容器、内容、页面与部件样式;
- **headless 复用**:核心状态机收敛在 `useCarousel(count、index、autoPlay 等配置)` 中,需要完全自定义 UI(如缩略图导航、3D 效果)时,可以基于它自行组装滚动视图,而不必 fork 组件;
- **受控 + 命令式并存**:既可以用 `index` + `onChange` 接入外部状态,也可以用 ref 在外部直接翻页。

### 实现说明与限制

- `loop` 通过首尾各渲染一页克隆实现,`data.length >= 2` 时才生效;空数据或单页数据会自动降级为静态容器;
- 指示器与箭头为浮层(`pointerEvents="box-none"`),不会遮挡手势拖拽区域;
- 页面尺寸跟随容器测量结果,支持容器尺寸动态变化(如旋转屏幕);
- 暂未支持 RTL 布局,页数特别多时未做虚拟化(轮播页数通常有限,按需后续扩展)。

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
- ✅ Carousel 通用轮播组件(自动播放 / 无缝循环 / 自定义指示器与箭头 / 受控模式)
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

Web端构建自动生成ES模块：
- **主入口** (`dist/web/index.js`) - 统一导出组件 (~129B)
- **Button组件** (`dist/web/Button/index.js`) - Button组件完整代码 (~6.6KB)

### 使用方式

组件统一从包根入口按名称导入：

```tsx
import { Button } from 'iot-cross-ui';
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
