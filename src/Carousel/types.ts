import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

/** 轮播方向 */
export type CarouselOrientation = 'horizontal' | 'vertical';

/** 默认指示器位置 */
export type CarouselIndicatorPosition = 'top' | 'bottom';

/** 传给自定义指示器 renderIndicator 的信息 */
export interface CarouselIndicatorInfo {
  /** 页面总数 */
  count: number;
  /** 当前激活页索引(从 0 开始) */
  activeIndex: number;
  /** 跳转到指定页 */
  goTo: (index: number) => void;
}

/** 传给自定义箭头 renderArrow 的信息 */
export interface CarouselArrowInfo {
  /** 箭头方向 */
  direction: 'prev' | 'next';
  /** 点击处理(边界禁用逻辑已由内部处理) */
  onPress: () => void;
  /** 是否处于边界禁用状态(loop 模式下永远为 false) */
  disabled: boolean;
}

export interface CarouselProps<T = unknown> {
  /** 轮播数据源 */
  data: readonly T[];
  /** 渲染每一页内容 */
  renderItem: (item: T, index: number) => ReactNode;
  /** 自定义每一页的 key */
  keyExtractor?: (item: T, index: number) => string;

  /** 非受控模式:初始页索引,仅在首次挂载生效 */
  defaultIndex?: number;
  /** 受控模式:当前页索引 */
  index?: number;
  /** 页面切换回调(手势、自动播放、goTo 等内部切换时触发) */
  onChange?: (index: number) => void;
  /** 是否无缝循环(首尾各渲染一页克隆),默认 false */
  loop?: boolean;
  /** 滚动方向,默认 'horizontal' */
  orientation?: CarouselOrientation;

  /** 是否自动播放,默认 false;非 loop 模式播放到末页后回到首页 */
  autoPlay?: boolean;
  /** 自动播放间隔(毫秒),默认 3000 */
  autoPlayInterval?: number;
  /** 鼠标悬停时暂停自动播放(仅 Web 端生效),默认 true */
  pauseOnHover?: boolean;

  /** 是否显示默认指示器,默认 true */
  showsIndicator?: boolean;
  /** 默认指示器位置,默认 'bottom' */
  indicatorPosition?: CarouselIndicatorPosition;
  /** 自定义指示器(设置后默认指示器不再渲染) */
  renderIndicator?: (info: CarouselIndicatorInfo) => ReactNode;
  /** 默认指示器圆点样式 */
  dotStyle?: StyleProp<ViewStyle>;
  /** 默认指示器激活圆点样式 */
  activeDotStyle?: StyleProp<ViewStyle>;
  /** 默认指示器容器样式 */
  indicatorContainerStyle?: StyleProp<ViewStyle>;

  /** 是否显示左右切换箭头,默认 false */
  showArrows?: boolean;
  /** 自定义箭头(设置后默认箭头不再渲染,需要自行处理定位) */
  renderArrow?: (info: CarouselArrowInfo) => ReactNode;
  /** 默认箭头样式 */
  arrowStyle?: StyleProp<ViewStyle>;

  /** 轮播容器样式(建议显式设置宽高,默认高度 200) */
  style?: StyleProp<ViewStyle>;
  /** 滚动内容容器样式 */
  contentContainerStyle?: StyleProp<ViewStyle>;
  /** 每一页容器样式 */
  itemContainerStyle?: StyleProp<ViewStyle>;
  /** 测试标识 */
  testID?: string;
}

/** 通过 ref 暴露的命令式方法 */
export interface CarouselRef {
  /** 跳转到指定页 */
  goTo: (index: number, animated?: boolean) => void;
  /** 切换到下一页(loop 模式下循环) */
  goNext: () => void;
  /** 切换到上一页(loop 模式下循环) */
  goPrev: () => void;
}
