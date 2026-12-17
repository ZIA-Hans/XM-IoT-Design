import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type { CarouselIndicatorPosition } from './types';

interface IndicatorProps {
  count: number;
  activeIndex: number;
  goTo: (index: number) => void;
  position: CarouselIndicatorPosition;
  dotStyle?: StyleProp<ViewStyle>;
  activeDotStyle?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * 默认指示器:一排可点击的小圆点,激活项加长。
 * 容器使用 pointerEvents="box-none",圆点之间的空白区域仍可透传给 ScrollView 拖拽。
 */
export const Indicator: React.FC<IndicatorProps> = ({
  count,
  activeIndex,
  goTo,
  position,
  dotStyle,
  activeDotStyle,
  containerStyle,
}) => {
  if (count === 0) return null;

  return (
    <View
      style={[
        styles.container,
        position === 'bottom' ? styles.bottom : styles.top,
        containerStyle,
      ]}
      pointerEvents="box-none"
    >
      {Array.from({ length: count }, (_, i) => {
        const active = i === activeIndex;
        return (
          <TouchableOpacity
            key={i}
            style={[styles.dot, active && [styles.activeDot, activeDotStyle], !active && dotStyle]}
            onPress={() => goTo(i)}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel={`切换到第 ${i + 1} 页`}
            testID={`carousel-dot-${i}`}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    bottom: 10,
  },
  top: {
    top: 10,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginHorizontal: 3,
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  activeDot: {
    width: 16,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
});
