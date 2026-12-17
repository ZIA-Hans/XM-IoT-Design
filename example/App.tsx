import React, { useRef, useState } from 'react';
import { ScrollView, StatusBar, View, Text, StyleSheet } from 'react-native';
import { Button, Carousel } from '../src';
import type { CarouselRef } from '../src';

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

// 轮播演示数据
const bannerSlides = [
  { color: '#4C7DF0', title: '设备总览', text: '全局掌握 IoT 设备运行状态' },
  { color: '#3FB984', title: '能耗分析', text: '按日 / 周 / 月查看能耗趋势' },
  { color: '#F5A623', title: '告警中心', text: '异常告警实时推送与处理' },
];

const SlideBanner: React.FC<{
  color: string;
  title: string;
  text: string;
  index: number;
}> = ({ color, title, text, index }) => (
  <View style={[styles.slide, { backgroundColor: color }]}>
    <Text style={styles.slideBadge}>{`第 ${index + 1} 屏`}</Text>
    <Text style={styles.slideTitle}>{title}</Text>
    <Text style={styles.slideText}>{text}</Text>
  </View>
);

// MVP版本示例内容
const ExampleContent: React.FC<{
  loading: boolean;
  setLoading: (value: boolean) => void;
}> = ({ loading, setLoading }) => {
  const handleLoadingTest = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  // 受控模式演示
  const [controlledIndex, setControlledIndex] = useState(0);
  const carouselRef = useRef<CarouselRef>(null);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* 标题区域 */}
      <View style={styles.header}>
        <Text style={styles.title}>IoT Cross UI - MVP版本</Text>
        <Text style={styles.subtitle}>Button / Carousel 组件演示</Text>
      </View>

      {/* 按钮示例 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Button · 不同变体</Text>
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
        <Text style={styles.sectionTitle}>Button · 不同尺寸与状态</Text>
        <View style={styles.buttonRow}>
          <Button title="Small" onPress={() => alert('Small按钮点击')} size="small" />
          <Button title="Medium" onPress={() => alert('Medium按钮点击')} size="medium" />
          <Button title="Large" onPress={() => alert('Large按钮点击')} size="large" />
        </View>
        <View style={styles.buttonRow}>
          <Button
            title={loading ? 'Loading...' : '测试Loading'}
            onPress={handleLoadingTest}
            loading={loading}
          />
          <Button title="禁用按钮" onPress={() => {}} disabled />
          <Button title="全宽按钮" onPress={() => alert('全宽按钮点击')} fullWidth />
        </View>
      </View>

      {/* 轮播示例:基础用法 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Carousel · 基础用法</Text>
        <Text style={styles.sectionDesc}>左右拖拽切换页面,底部圆点指示器可点击跳转。</Text>
        <Carousel
          data={bannerSlides}
          style={styles.carousel}
          testID="carousel-basic"
          renderItem={(item, index) => (
            <SlideBanner {...item} index={index} />
          )}
        />
      </View>

      {/* 轮播示例:自动播放 + 无缝循环 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Carousel · 自动播放 + 无缝循环</Text>
        <Text style={styles.sectionDesc}>
          每 2.5 秒自动切换,从最后一屏继续前进会无缝回到第一屏(loop);Web 端悬停可暂停。
        </Text>
        <Carousel
          data={bannerSlides}
          style={styles.carousel}
          testID="carousel-loop"
          autoPlay
          autoPlayInterval={2500}
          loop
          renderItem={(item, index) => (
            <SlideBanner {...item} index={index} />
          )}
        />
      </View>

      {/* 轮播示例:自定义指示器 + 箭头 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Carousel · 自定义指示器 + 箭头</Text>
        <Text style={styles.sectionDesc}>
          通过 renderIndicator 把圆点换成数字页码,showArrows 打开左右切换箭头。
        </Text>
        <Carousel
          data={bannerSlides}
          style={styles.carousel}
          testID="carousel-custom"
          showArrows
          renderIndicator={({ count, activeIndex, goTo }) => (
            <View style={styles.customIndicator} pointerEvents="box-none">
              {Array.from({ length: count }, (_, i) => (
                <Text
                  key={i}
                  onPress={() => goTo(i)}
                  style={[styles.customDot, i === activeIndex && styles.customDotActive]}
                >
                  {i + 1}
                </Text>
              ))}
            </View>
          )}
          renderItem={(item, index) => (
            <SlideBanner {...item} index={index} />
          )}
        />
      </View>

      {/* 轮播示例:受控模式 */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Carousel · 受控模式 + 命令式调用</Text>
        <Text style={styles.sectionDesc}>
          外部状态驱动页面切换,ref 也可以直接调用 goNext / goPrev / goTo。
        </Text>
        <Carousel
          ref={carouselRef}
          data={bannerSlides}
          style={styles.carousel}
          testID="carousel-controlled"
          index={controlledIndex}
          onChange={setControlledIndex}
          showArrows
          renderItem={(item, index) => (
            <SlideBanner {...item} index={index} />
          )}
        />
        <View style={styles.buttonRow}>
          <Button
            title="上一屏"
            variant="secondary"
            size="small"
            onPress={() => setControlledIndex((i) => Math.max(0, i - 1))}
            disabled={controlledIndex <= 0}
          />
          <Button
            title="下一屏"
            variant="secondary"
            size="small"
            onPress={() => setControlledIndex((i) => Math.min(bannerSlides.length - 1, i + 1))}
            disabled={controlledIndex >= bannerSlides.length - 1}
          />
          <Button
            title="回到第一屏"
            variant="secondary"
            size="small"
            onPress={() => carouselRef.current?.goTo(0)}
          />
        </View>
        <Text style={styles.controlledText} testID="controlled-index">
          {`当前第 ${controlledIndex + 1} 屏`}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>这是一个跨端组件的MVP版本演示</Text>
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
    marginBottom: 8,
  },
  sectionDesc: {
    fontSize: 13,
    color: '#6C757D',
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  carousel: {
    height: 180,
    borderRadius: 12,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  slideBadge: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.85)',
    marginBottom: 8,
  },
  slideTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 6,
  },
  slideText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  customIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customDot: {
    minWidth: 22,
    height: 22,
    lineHeight: 22,
    marginHorizontal: 3,
    textAlign: 'center',
    fontSize: 12,
    color: '#ffffff',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 11,
    overflow: 'hidden',
  },
  customDotActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    color: '#212529',
    fontWeight: '600',
  },
  controlledText: {
    marginTop: 8,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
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
