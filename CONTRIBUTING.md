# 贡献指南

感谢您对 IoT Cross UI 项目的关注！我们欢迎任何形式的贡献。

## 🚀 开始开发

### 环境要求

- Node.js >= 16.0.0
- npm >= 7.0.0
- React Native 开发环境（用于移动端测试）

### 安装依赖

```bash
git clone https://github.com/your-username/iot-cross-ui.git
cd iot-cross-ui
npm install
```

### 开发模式

```bash
# 启动Web端开发服务器
npm run dev:web

# 启动React Native开发
npm run dev:rn

# 同时启动两端开发
npm run dev
```

## 🧪 测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm test -- --coverage

# 监听模式运行测试
npm test -- --watch
```

## 🔧 代码规范

### ESLint

```bash
# 检查代码规范
npm run lint

# 自动修复可修复的问题
npm run lint -- --fix
```

### TypeScript

```bash
# 类型检查
npm run type-check
```

## 📦 构建

```bash
# 构建所有平台
npm run build

# 仅构建Web端
npm run build:web

# 仅构建RN端
npm run build:rn
```

## 🤝 贡献流程

1. **Fork** 本仓库
2. **创建** 功能分支 (`git checkout -b feature/AmazingFeature`)
3. **提交** 更改 (`git commit -m 'Add some AmazingFeature'`)
4. **推送** 到分支 (`git push origin feature/AmazingFeature`)
5. **提交** Pull Request

## 📝 提交消息规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
type(scope): subject

body

footer
```

### 类型 (type)
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

### 示例
```
feat(button): add loading state support

Add loading prop to Button component to show loading spinner
when the button is in loading state.

Closes #123
```

## 🐛 报告问题

报告问题时，请提供以下信息：

1. **环境信息**
   - 操作系统
   - Node.js版本
   - React/React Native版本
   - 浏览器版本（Web端）

2. **重现步骤**
   - 详细的步骤描述
   - 预期行为
   - 实际行为

3. **代码示例**
   - 最小重现代码
   - 相关配置文件

## 💡 功能请求

提交功能请求时，请说明：

1. **用例场景** - 为什么需要这个功能
2. **预期行为** - 功能应该如何工作
3. **替代方案** - 是否考虑过其他解决方案

## 📋 开发注意事项

### 跨平台兼容性

1. **组件开发**
   - 优先使用React Native基础组件
   - 避免使用平台特定API
   - 使用`Platform.select()`处理平台差异

2. **样式编写**
   - 使用StyleSheet定义样式
   - 避免Web专有CSS属性
   - 注意不同平台的样式差异

3. **测试要求**
   - 新组件必须包含单元测试
   - 测试覆盖率应保持在80%以上
   - 同时在Web和移动端验证功能

### 代码质量

1. **TypeScript**
   - 使用严格的类型定义
   - 避免使用`any`类型
   - 导出所有必要的类型定义

2. **性能考虑**
   - 避免不必要的重新渲染
   - 使用React.memo优化组件
   - 注意大列表的性能问题

## 📄 许可证

通过贡献代码，您同意您的贡献将在MIT许可证下授权。