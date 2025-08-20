import React, { useState } from 'react';
import { ScrollView, StatusBar, View, Text, StyleSheet } from 'react-native';
import { Button } from '../src';

// MVP版本示例应用
const ExampleApp: React.FC = () => {
  const [loading, setLoading] = useState(false);

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ExampleContent loading={loading} setLoading={setLoading} />
    </>
  );
};

// MVP版本示例内容
const ExampleContent: React.FC<{
  loading: boolean;
  setLoading: (value: boolean) => void;
}> = ({ loading, setLoading }) => {
  const handleLoadingTest = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* 标题区域 */}
      <View style={styles.header}>
        <Text style={styles.title}>IoT Cross UI - MVP版本</Text>
        <Text style={styles.subtitle}>Button组件演示</Text>
      </View>

      {/* 按钮示例 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>不同变体</Text>
        <View style={styles.buttonRow}>
          <Button title="Primary" onPress={() => alert('Primary按钮点击')} variant="primary" />
          <Button title="Secondary" onPress={() => alert('Secondary按钮点击')} variant="secondary" />
        </View>
        <View style={styles.buttonRow}>
          <Button title="Success" onPress={() => alert('Success按钮点击')} variant="success" />
          <Button title="Warning" onPress={() => alert('Warning按钮点击')} variant="warning" />
          <Button title="Error" onPress={() => alert('Error按钮点击')} variant="error" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>不同尺寸</Text>
        <View style={styles.buttonColumn}>
          <Button title="Small Button" onPress={() => alert('Small按钮点击')} size="small" />
          <Button title="Medium Button" onPress={() => alert('Medium按钮点击')} size="medium" />
          <Button title="Large Button" onPress={() => alert('Large按钮点击')} size="large" />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>特殊状态</Text>
        <View style={styles.buttonColumn}>
          <Button 
            title={loading ? "Loading..." : "测试Loading"} 
            onPress={handleLoadingTest} 
            loading={loading}
          />
          <Button title="禁用按钮" onPress={() => {}} disabled />
          <Button title="全宽按钮" onPress={() => alert('全宽按钮点击')} fullWidth />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>这是一个跨端Button组件的MVP版本演示</Text>
        <Text style={styles.footerText}>支持React和React Native</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6C757D',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  buttonColumn: {
    gap: 12,
  },
  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  footerText: {
    fontSize: 14,
    color: '#6C757D',
    textAlign: 'center',
    marginBottom: 4,
  },
});

export default ExampleApp;