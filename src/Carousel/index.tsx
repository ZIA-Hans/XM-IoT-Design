import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Arrows } from './Arrows';
import { Indicator } from './Indicator';
import { useCarousel } from './useCarousel';
import type {
  CarouselArrowInfo,
  CarouselProps,
  CarouselRef,
} from './types';

interface CarouselPage<T> {
  key: string;
  item: T;
  index: number;
}

function CarouselInner<T = unknown>(
  {
    data,
    renderItem,
    keyExtractor,
    defaultIndex,
    index,
    onChange,
    loop = false,
    orientation = 'horizontal',
    autoPlay = false,
    autoPlayInterval = 3000,
    pauseOnHover = true,
    showsIndicator = true,
    indicatorPosition = 'bottom',
    renderIndicator,
    dotStyle,
    activeDotStyle,
    indicatorContainerStyle,
    showArrows = false,
    renderArrow,
    arrowStyle,
    style,
    contentContainerStyle,
    itemContainerStyle,
    testID,
  }: CarouselProps<T>,
  ref: React.ForwardedRef<CarouselRef>,
) {
  const count = data.length;

  const carousel = useCarousel({
    count,
    defaultIndex,
    index,
    onChange,
    loop,
    orientation,
    autoPlay,
    autoPlayInterval,
    pauseOnHover,
  });

  React.useImperativeHandle(
    ref,
    () => ({ goTo: carousel.goTo, goNext: carousel.goNext, goPrev: carousel.goPrev }),
    [carousel.goTo, carousel.goNext, carousel.goPrev],
  );

  // 渲染列表:loop 模式下首尾各补一页克隆,实现无缝循环
  const pages = React.useMemo(() => {
    const keyOf = (item: T, i: number) => (keyExtractor ? keyExtractor(item, i) : `item-${i}`);
    const list: CarouselPage<T>[] = data.map((item, i) => ({
      key: keyOf(item, i),
      item,
      index: i,
    }));
    if (!loop || count < 2) return list;
    return [
      { key: `$loop-head-${list[count - 1].key}`, item: data[count - 1], index: count - 1 },
      ...list,
      { key: `$loop-tail-${list[0].key}`, item: data[0], index: 0 },
    ];
  }, [data, keyExtractor, loop, count]);

  if (count === 0) {
    return <View style={[styles.root, style]} testID={testID} />;
  }

  const { width, height } = carousel.pageSize;
  const sized = width > 0 && height > 0;
  const itemSizeStyle = sized ? { width, height } : null;

  const arrowInfo = (direction: 'prev' | 'next'): CarouselArrowInfo => ({
    direction,
    onPress: direction === 'prev' ? carousel.goPrev : carousel.goNext,
    disabled: !loop
      && (direction === 'prev'
        ? carousel.activeIndex <= 0
        : carousel.activeIndex >= count - 1),
  });

  const showDefaultIndicator = showsIndicator && count > 1 && !renderIndicator;
  const showDefaultArrows = showArrows && count > 1 && !renderArrow;

  return (
    <View style={[styles.root, style]} testID={testID} {...carousel.hoverPauseProps}>
      <ScrollView
        {...carousel.scrollViewProps}
        style={styles.scrollView}
        contentContainerStyle={[
          orientation === 'horizontal' && styles.contentContainerRow,
          contentContainerStyle,
        ]}
      >
        {sized
          && pages.map((page) => (
            <View key={page.key} style={[itemSizeStyle, itemContainerStyle]}>
              {renderItem(page.item, page.index)}
            </View>
          ))}
      </ScrollView>

      {renderIndicator && count > 1 ? (
        renderIndicator({
          count,
          activeIndex: carousel.activeIndex,
          goTo: carousel.goTo,
        })
      ) : showDefaultIndicator ? (
        <Indicator
          count={count}
          activeIndex={carousel.activeIndex}
          goTo={carousel.goTo}
          position={indicatorPosition}
          dotStyle={dotStyle}
          activeDotStyle={activeDotStyle}
          containerStyle={indicatorContainerStyle}
        />
      ) : null}

      {renderArrow && count > 1 ? (
        <>
          {renderArrow(arrowInfo('prev'))}
          {renderArrow(arrowInfo('next'))}
        </>
      ) : showDefaultArrows ? (
        <Arrows
          loop={loop}
          count={count}
          activeIndex={carousel.activeIndex}
          goPrev={carousel.goPrev}
          goNext={carousel.goNext}
          arrowStyle={arrowStyle}
        />
      ) : null}
    </View>
  );
}

/**
 * 通用轮播组件:一套代码同时支持 React 和 React Native。
 *
 * - 易用:`<Carousel data={...} renderItem={...} />` 即可工作,自动播放、循环、指示器均可配置;
 * - 易维护:核心状态收敛在 useCarousel(headless)中,UI 仅为薄薄的视图层;
 * - 拓展性好:renderItem/renderIndicator/renderArrow 任意替换内置部件,
 *   style 体系逐层可覆盖,受控模式 + ref 命令式 API 便于外部集成。
 */
export const Carousel = React.forwardRef(CarouselInner) as unknown as <T = unknown>(
  props: CarouselProps<T> & { ref?: React.Ref<CarouselRef> },
) => React.ReactElement | null;

export { useCarousel };
export type {
  CarouselProps,
  CarouselRef,
  CarouselIndicatorInfo,
  CarouselArrowInfo,
  CarouselOrientation,
  CarouselIndicatorPosition,
} from './types';

const styles = StyleSheet.create({
  root: {
    height: 200,
    overflow: 'hidden',
  },
  scrollView: {
    flex: 1,
  },
  contentContainerRow: {
    flexDirection: 'row',
  },
});
