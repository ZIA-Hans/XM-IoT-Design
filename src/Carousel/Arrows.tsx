import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import type { CarouselArrowInfo } from './types';

interface ArrowsProps {
  loop: boolean;
  count: number;
  activeIndex: number;
  goPrev: () => void;
  goNext: () => void;
  arrowStyle?: StyleProp<ViewStyle>;
}

interface ArrowButtonProps extends CarouselArrowInfo {
  style?: StyleProp<ViewStyle>;
}

/** 单个箭头按钮,绝对定位在轮播左右两侧垂直居中 */
const ArrowButton: React.FC<ArrowButtonProps> = ({ direction, onPress, disabled, style }) => (
  <TouchableOpacity
    style={[
      styles.arrow,
      direction === 'prev' ? styles.prev : styles.next,
      disabled && styles.disabled,
      style,
    ]}
    onPress={onPress}
    disabled={disabled}
    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
    accessibilityRole="button"
    accessibilityLabel={direction === 'prev' ? '上一页' : '下一页'}
    testID={`carousel-arrow-${direction}`}
  >
    <Text style={styles.icon}>{direction === 'prev' ? '‹' : '›'}</Text>
  </TouchableOpacity>
);

/**
 * 默认左右切换箭头:非 loop 模式下到达边界时自动禁用对应方向的箭头。
 * 需要不同的视觉或交互时,可通过 Carousel 的 renderArrow 自行替换。
 */
export const Arrows: React.FC<ArrowsProps> = ({
  loop,
  count,
  activeIndex,
  goPrev,
  goNext,
  arrowStyle,
}) => {
  if (count < 2) return null;

  return (
    <>
      <ArrowButton
        direction="prev"
        onPress={goPrev}
        disabled={!loop && activeIndex <= 0}
        style={arrowStyle}
      />
      <ArrowButton
        direction="next"
        onPress={goNext}
        disabled={!loop && activeIndex >= count - 1}
        style={arrowStyle}
      />
    </>
  );
};

const styles = StyleSheet.create({
  arrow: {
    position: 'absolute',
    top: '50%',
    marginTop: -18,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  prev: {
    left: 12,
  },
  next: {
    right: 12,
  },
  disabled: {
    opacity: 0.35,
  },
  icon: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '600',
    textAlign: 'center',
  },
});
