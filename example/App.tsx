import React, { useState } from 'react';
import { ScrollView, StatusBar } from 'react-native';
import {
  ThemeProvider,
  defaultTheme,
  darkTheme,
  Button,
  Text,
  View,
  Card,
  Input,
  useTheme,
  platformUtils,
} from '../src';

// 示例应用主组件
const ExampleApp: React.FC = () => {
  const [isDark, setIsDark] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  const theme = isDark ? darkTheme : defaultTheme;

  return (
    <ThemeProvider theme={theme}>
      <StatusBar 
        barStyle={isDark ? 'light-content' : 'dark-content'} 
        backgroundColor={theme.colors.background}
      />
      <ExampleContent 
        isDark={isDark}
        setIsDark={setIsDark}
        inputValue={inputValue}
        setInputValue={setInputValue}
        loading={loading}
        setLoading={setLoading}
      />
    </ThemeProvider>
  );
};

// 示例内容组件
const ExampleContent: React.FC<{
  isDark: boolean;
  setIsDark: (value: boolean) => void;
  inputValue: string;
  setInputValue: (value: string) => void;
  loading: boolean;
  setLoading: (value: boolean) => void;
}> = ({ isDark, setIsDark, inputValue, setInputValue, loading, setLoading }) => {
  const theme = useTheme();

  const handleLoadingTest = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
      }}
      contentContainerStyle={{ padding: 16 }}
    >
      {/* 标题区域 */}
      <View padding="lg" background="surface" borderRadius="lg" margin="md">
        <Text variant="h1" color="primary" style={{ textAlign: 'center' }}>
          IoT Cross UI
        </Text>
        <Text variant="body1" color="textSecondary" style={{ textAlign: 'center', marginTop: 8 }}>
          跨端组件库示例 - 当前平台: {platformUtils.current}
        </Text>
      </View>

      {/* 主题切换 */}
      <Card elevation={2} style={{ marginVertical: 16 }}>
        <Text variant="h3" style={{ marginBottom: 16 }}>主题设置</Text>
        <Button
          title={isDark ? '切换到浅色主题' : '切换到深色主题'}
          onPress={() => setIsDark(!isDark)}
          variant="secondary"
          fullWidth
        />
      </Card>

      {/* 按钮示例 */}
      <Card elevation={2} style={{ marginVertical: 16 }}>
        <Text variant="h3" style={{ marginBottom: 16 }}>按钮组件</Text>
        
        <View style={{ marginBottom: 12 }}>
          <Text variant="body2" style={{ marginBottom: 8 }}>不同变体:</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button title="Primary" onPress={() => {}} variant="primary" />
            <Button title="Success" onPress={() => {}} variant="success" />
            <Button title="Warning" onPress={() => {}} variant="warning" />
            <Button title="Error" onPress={() => {}} variant="error" />
          </View>
        </View>

        <View style={{ marginBottom: 12 }}>
          <Text variant="body2" style={{ marginBottom: 8 }}>不同尺寸:</Text>
          <View style={{ gap: 8 }}>
            <Button title="Small Button" onPress={() => {}} size="small" />
            <Button title="Medium Button" onPress={() => {}} size="medium" />
            <Button title="Large Button" onPress={() => {}} size="large" />
          </View>
        </View>

        <View>
          <Text variant="body2" style={{ marginBottom: 8 }}>状态示例:</Text>
          <View style={{ gap: 8 }}>
            <Button 
              title={loading ? "Loading..." : "测试Loading"} 
              onPress={handleLoadingTest} 
              loading={loading}
            />
            <Button title="禁用按钮" onPress={() => {}} disabled />
            <Button title="全宽按钮" onPress={() => {}} fullWidth />
          </View>
        </View>
      </Card>

      {/* 文本示例 */}
      <Card elevation={2} style={{ marginVertical: 16 }}>
        <Text variant="h3" style={{ marginBottom: 16 }}>文本组件</Text>
        
        <Text variant="h1" style={{ marginBottom: 8 }}>这是H1标题</Text>
        <Text variant="h2" style={{ marginBottom: 8 }}>这是H2标题</Text>
        <Text variant="h3" style={{ marginBottom: 8 }}>这是H3标题</Text>
        <Text variant="body1" style={{ marginBottom: 8 }}>这是Body1正文</Text>
        <Text variant="body2" style={{ marginBottom: 8 }}>这是Body2正文</Text>
        <Text variant="caption" color="textSecondary">这是Caption说明文字</Text>
        
        <View style={{ marginTop: 16 }}>
          <Text variant="body1" weight="regular">常规字重</Text>
          <Text variant="body1" weight="medium">中等字重</Text>
          <Text variant="body1" weight="bold">加粗字重</Text>
        </View>
      </Card>

      {/* 输入框示例 */}
      <Card elevation={2} style={{ marginVertical: 16 }}>
        <Text variant="h3" style={{ marginBottom: 16 }}>输入框组件</Text>
        
        <Input
          label="用户名"
          value={inputValue}
          onChangeText={setInputValue}
          placeholder="请输入用户名"
          style={{ marginBottom: 16 }}
        />
        
        <Input
          label="密码"
          value=""
          onChangeText={() => {}}
          placeholder="请输入密码"
          secureTextEntry
          style={{ marginBottom: 16 }}
        />
        
        <Input
          label="邮箱"
          value=""
          onChangeText={() => {}}
          placeholder="请输入邮箱"
          keyboardType="email-address"
          error="邮箱格式不正确"
          style={{ marginBottom: 16 }}
        />
        
        <Input
          label="备注"
          value=""
          onChangeText={() => {}}
          placeholder="请输入备注信息"
          multiline
        />
      </Card>

      {/* 布局示例 */}
      <Card elevation={2} style={{ marginVertical: 16 }}>
        <Text variant="h3" style={{ marginBottom: 16 }}>布局组件</Text>
        
        <View 
          padding="md" 
          background="primary" 
          borderRadius="md"
          style={{ marginBottom: 16 }}
        >
          <Text color="background">带内边距和背景的View</Text>
        </View>
        
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View 
            padding="sm" 
            background="success" 
            borderRadius="sm"
            style={{ flex: 1 }}
          >
            <Text variant="caption" color="background" style={{ textAlign: 'center' }}>
              Success
            </Text>
          </View>
          <View 
            padding="sm" 
            background="warning" 
            borderRadius="sm"
            style={{ flex: 1 }}
          >
            <Text variant="caption" color="background" style={{ textAlign: 'center' }}>
              Warning
            </Text>
          </View>
          <View 
            padding="sm" 
            background="error" 
            borderRadius="sm"
            style={{ flex: 1 }}
          >
            <Text variant="caption" color="background" style={{ textAlign: 'center' }}>
              Error
            </Text>
          </View>
        </View>
      </Card>

      {/* 平台信息 */}
      <Card elevation={2} style={{ marginVertical: 16 }}>
        <Text variant="h3" style={{ marginBottom: 16 }}>平台信息</Text>
        <Text variant="body2">当前平台: {platformUtils.current}</Text>
        <Text variant="body2">是否为Web: {platformUtils.isWeb ? '是' : '否'}</Text>
        <Text variant="body2">是否为iOS: {platformUtils.isIOS ? '是' : '否'}</Text>
        <Text variant="body2">是否为Android: {platformUtils.isAndroid ? '是' : '否'}</Text>
      </Card>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
};

export default ExampleApp;