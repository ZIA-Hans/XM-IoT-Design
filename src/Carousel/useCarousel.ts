import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  ViewProps,
} from 'react-native';
import type { CarouselOrientation } from './types';

/** 动画滚动结束后,等待其完成再执行首尾闭环校正的兜底延时(毫秒) */
const CANONICALIZE_DELAY = 600;
/** 停稳检测:判定滚动位置已经停在某一页中心的误差(像素) */
const SNAP_EPSILON = 2;
/** 停稳检测最多重试次数,避免滚动长期不停稳时空转 */
const MAX_CANONICALIZE_RETRY = 3;
/** 自动播放最小间隔(毫秒),防止间隔过小导致滚动动画互相打断 */
const MIN_AUTO_PLAY_INTERVAL = 500;
/**
 * Web 端滚动停稳判定延时(毫秒):
 * react-native-web 的 ScrollView 没有分页吸附、也不会派发动量事件,
 * 滚动停止后由定时器负责吸附到最近页并完成克隆页闭环。
 */
const WEB_SETTLE_DELAY = 150;

function clampIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  if (index < 0) return 0;
  if (index > count - 1) return count - 1;
  return index;
}

export interface UseCarouselOptions {
  /** 页面总数 */
  count: number;
  /** 非受控模式:初始页索引 */
  defaultIndex?: number;
  /** 受控模式:当前页索引 */
  index?: number;
  /** 是否无缝循环 */
  loop?: boolean;
  /** 滚动方向 */
  orientation?: CarouselOrientation;
  /** 是否自动播放 */
  autoPlay?: boolean;
  /** 自动播放间隔(毫秒) */
  autoPlayInterval?: number;
  /** 鼠标悬停时暂停自动播放(仅 Web 端生效) */
  pauseOnHover?: boolean;
  /** 页面切换回调 */
  onChange?: (index: number) => void;
}

export interface UseCarouselResult {
  /** 当前激活页索引 */
  activeIndex: number;
  /** 是否已完成首次布局测量 */
  ready: boolean;
  /** 每一页尺寸(等于轮播可视区域大小) */
  pageSize: { width: number; height: number };
  /** 跳转到指定页 */
  goTo: (index: number, animated?: boolean) => void;
  /** 切换到下一页(loop 模式下循环) */
  goNext: () => void;
  /** 切换到上一页(loop 模式下循环) */
  goPrev: () => void;
  /** 直接展开到 ScrollView 上的属性 */
  scrollViewProps: {
    ref: React.MutableRefObject<ScrollView | null>;
    horizontal: boolean;
    pagingEnabled: true;
    scrollEnabled: boolean;
    showsHorizontalScrollIndicator: false;
    showsVerticalScrollIndicator: false;
    scrollEventThrottle: 16;
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
    onScrollBeginDrag: () => void;
    onScrollEndDrag: () => void;
    onMomentumScrollEnd: () => void;
    onLayout: (event: LayoutChangeEvent) => void;
  };
  /** 展开到容器 View 上的悬停暂停属性(仅 Web 且 autoPlay 时有内容) */
  hoverPauseProps: ViewProps;
}

/** 一次程序化动画导航的过程记录:动画途中只静默跟随,到达目标页后才对外通知 */
interface Flight {
  targetPhysical: number;
  targetLogical: number;
}

/**
 * 轮播的核心状态机(headless):
 * - 用 ScrollView pagingEnabled 负责手势拖拽,`useCarousel` 负责索引、自动播放与首尾闭环;
 * - loop 通过首尾各渲染一页克隆实现,滚动停在克隆页后立即无动画校正回规范页;
 * - 所有高频滚动事件只写 ref,仅索引真正变化时才 setState,避免滚动期间重复渲染;
 * - 程序化动画导航(flight)期间的中间滚动位置不对外触发 onChange,
 *   避免受控模式下父组件的回写打断动画。
 */
export function useCarousel(options: UseCarouselOptions): UseCarouselResult {
  const {
    count,
    defaultIndex = 0,
    index,
    loop = false,
    orientation = 'horizontal',
    autoPlay = false,
    autoPlayInterval = 3000,
    pauseOnHover = true,
    onChange,
  } = options;

  const horizontal = orientation === 'horizontal';
  const infinite = loop && count > 1;

  const scrollRef = useRef<ScrollView | null>(null);
  const [activeIndex, setActiveIndex] = useState(() =>
    clampIndex(index ?? defaultIndex, count),
  );
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [ready, setReady] = useState(false);

  // 可变状态的唯一事实来源:滚动事件只更新 ref,索引变化才触发渲染
  const indexRef = useRef(activeIndex);
  const physicalRef = useRef(-1); // 当前物理页(含首尾克隆页,-1 表示尚未定位)
  const flightRef = useRef<Flight | null>(null);
  const draggingRef = useRef(false);
  const hoverRef = useRef(false);
  const offsetRef = useRef<number | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const readyRef = useRef(false);
  const canonicalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canonicalRetryRef = useRef(0);
  // 最近一次对外通知的索引,用于识别受控模式下的 props 回显与去重
  const lastCommittedRef = useRef<number | null>(null);

  // 每次渲染同步最新 props,保证回调始终读取到最新值
  const countRef = useRef(count);
  const infiniteRef = useRef(infinite);
  const horizontalRef = useRef(horizontal);
  const onChangeRef = useRef(onChange);
  countRef.current = count;
  infiniteRef.current = infinite;
  horizontalRef.current = horizontal;
  onChangeRef.current = onChange;

  /** 物理页(含克隆页) -> 逻辑页索引 */
  const mapPhysicalToLogical = useCallback((physical: number) => {
    const n = countRef.current;
    if (infiniteRef.current) {
      if (physical <= 0) return n - 1;
      if (physical >= n + 1) return 0;
      return physical - 1;
    }
    return clampIndex(physical, n);
  }, []);

  /** 把物理页归一化到规范页(非克隆页) */
  const canonicalPhysicalOf = useCallback((physical: number) => {
    const n = countRef.current;
    if (!infiniteRef.current) return clampIndex(physical, n);
    if (physical <= 0) return n;
    if (physical >= n + 1) return 1;
    return physical;
  }, []);

  /** 逻辑页索引 -> 规范物理页 */
  const physicalIndexOf = useCallback((logical: number) => {
    const n = countRef.current;
    return infiniteRef.current ? clampIndex(logical, n) + 1 : clampIndex(logical, n);
  }, []);

  /** 同步内部索引状态(不通知外部) */
  const setIndexState = useCallback((logical: number) => {
    if (logical === indexRef.current) return;
    indexRef.current = logical;
    setActiveIndex(logical);
  }, []);

  /** 对外通知索引变化(按 lastCommitted 去重) */
  const emitLogical = useCallback((logical: number) => {
    if (logical === lastCommittedRef.current) return;
    lastCommittedRef.current = logical;
    onChangeRef.current?.(logical);
  }, []);

  /** 更新内部索引状态,并按需通知外部 */
  const commitIndex = useCallback(
    (logical: number, emit: boolean) => {
      setIndexState(logical);
      if (emit) emitLogical(logical);
    },
    [setIndexState, emitLogical],
  );

  /** 滚动到指定物理页;未完成布局时仅记录目标,等布局后再定位 */
  const scrollToPhysical = useCallback((physical: number, animated: boolean) => {
    physicalRef.current = physical;
    if (!readyRef.current) return;
    const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
    if (axisSize <= 0) return;
    const scrollView = scrollRef.current;
    if (!scrollView) return;
    const offset = axisSize * physical;
    if (horizontalRef.current) {
      scrollView.scrollTo({ x: offset, y: 0, animated });
    } else {
      scrollView.scrollTo({ x: 0, y: offset, animated });
    }
  }, []);

  const canonicalizeRef = useRef<() => void>(() => {});

  /** 安排一次延迟的首尾闭环校正 */
  const scheduleCanonicalize = useCallback(() => {
    if (canonicalTimerRef.current) clearTimeout(canonicalTimerRef.current);
    canonicalTimerRef.current = setTimeout(() => {
      canonicalTimerRef.current = null;
      canonicalizeRef.current();
    }, CANONICALIZE_DELAY);
  }, []);

  /** 结束当前的程序化导航过程;emitActual 表示把实际所在位置通知给外部 */
  const resolveFlight = useCallback(
    (emitActual: boolean) => {
      const flight = flightRef.current;
      if (!flight) return;
      flightRef.current = null;
      if (emitActual) {
        const logical = mapPhysicalToLogical(physicalRef.current);
        setIndexState(logical);
        emitLogical(logical);
      }
    },
    [mapPhysicalToLogical, setIndexState, emitLogical],
  );

  /**
   * Web 端滚动停稳兜底:react-native-web 的 ScrollView 没有分页吸附、也不会派发动量事件,
   * 滚动事件停止后由该定时器把位置吸附到最近页,并完成克隆页闭环校正。
   */
  const refreshSettleTimer = useCallback(() => {
    if (Platform.OS !== 'web') return;
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      settleTimerRef.current = null;
      if (draggingRef.current) return;
      const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
      if (!readyRef.current || axisSize <= 0) return;
      const offset = offsetRef.current;
      if (offset === null) return;
      const n = countRef.current;
      const maxPhysical = infiniteRef.current ? n + 1 : n - 1;
      const nearest = Math.min(Math.max(Math.round(offset / axisSize), 0), maxPhysical);
      if (Math.abs(offset - nearest * axisSize) > SNAP_EPSILON) {
        // 不在任何一页中心:吸附到最近页
        scrollToPhysical(nearest, true);
        return;
      }
      resolveFlight(true);
      canonicalizeRef.current();
    }, WEB_SETTLE_DELAY);
  }, [scrollToPhysical, resolveFlight]);

  /** 把停在克隆页上的位置无动画校正回规范页 */
  const canonicalize = useCallback(() => {
    if (draggingRef.current) return;
    const physical = physicalRef.current;
    const target = canonicalPhysicalOf(physical);
    if (target === physical) {
      canonicalRetryRef.current = 0;
      return;
    }
    const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
    const offset = offsetRef.current;
    // 只有滚动已经停在克隆页中心时才立即校正,否则视为仍在滚动,稍后重试
    const settled =
      offset !== null && axisSize > 0 && Math.abs(offset - physical * axisSize) <= SNAP_EPSILON;
    if (!settled) {
      if (canonicalRetryRef.current < MAX_CANONICALIZE_RETRY) {
        canonicalRetryRef.current += 1;
        scheduleCanonicalize();
      }
      return;
    }
    canonicalRetryRef.current = 0;
    scrollToPhysical(target, false);
  }, [canonicalPhysicalOf, scheduleCanonicalize, scrollToPhysical]);
  canonicalizeRef.current = canonicalize;

  const goTo = useCallback(
    (index: number, animated = true) => {
      const n = countRef.current;
      if (n === 0) return;
      const target = clampIndex(index, n);
      commitIndex(target, true);
      const targetPhysical = physicalIndexOf(target);
      flightRef.current = animated ? { targetPhysical, targetLogical: target } : null;
      scrollToPhysical(targetPhysical, animated);
    },
    [commitIndex, physicalIndexOf, scrollToPhysical],
  );

  const goNext = useCallback(() => {
    const n = countRef.current;
    if (n < 2) return;
    if (!infiniteRef.current) {
      const cur = indexRef.current;
      if (cur < n - 1) {
        commitIndex(cur + 1, true);
        flightRef.current = { targetPhysical: cur + 1, targetLogical: cur + 1 };
        scrollToPhysical(cur + 1, true);
      }
      return;
    }
    // loop:从规范位置向前进一页(可能进入首部克隆页),停稳后再校正回规范页
    const targetPhysical = physicalIndexOf(indexRef.current) + 1;
    const targetLogical = mapPhysicalToLogical(targetPhysical);
    commitIndex(targetLogical, true);
    flightRef.current = { targetPhysical, targetLogical };
    scrollToPhysical(targetPhysical, true);
    if (targetPhysical >= n + 1) scheduleCanonicalize();
  }, [mapPhysicalToLogical, physicalIndexOf, scheduleCanonicalize, commitIndex, scrollToPhysical]);

  const goPrev = useCallback(() => {
    const n = countRef.current;
    if (n < 2) return;
    if (!infiniteRef.current) {
      const cur = indexRef.current;
      if (cur > 0) {
        commitIndex(cur - 1, true);
        flightRef.current = { targetPhysical: cur - 1, targetLogical: cur - 1 };
        scrollToPhysical(cur - 1, true);
      }
      return;
    }
    // loop:从规范位置向后退一页(可能进入尾部克隆页),停稳后再校正回规范页
    const targetPhysical = physicalIndexOf(indexRef.current) - 1;
    const targetLogical = mapPhysicalToLogical(targetPhysical);
    commitIndex(targetLogical, true);
    flightRef.current = { targetPhysical, targetLogical };
    scrollToPhysical(targetPhysical, true);
    if (targetPhysical <= 0) scheduleCanonicalize();
  }, [mapPhysicalToLogical, physicalIndexOf, scheduleCanonicalize, commitIndex, scrollToPhysical]);

  // 自动播放的定时器里通过 ref 调用最新的导航方法,避免闭包过期
  const goNextRef = useRef(goNext);
  const goToRef = useRef(goTo);
  goNextRef.current = goNext;
  goToRef.current = goTo;

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
      if (axisSize <= 0) return;
      const contentOffset = event.nativeEvent.contentOffset;
      const offset = horizontalRef.current ? contentOffset.x : contentOffset.y;
      offsetRef.current = offset;
      const n = countRef.current;
      if (n === 0) return;
      const physical = Math.round(offset / axisSize);
      physicalRef.current = physical;
      const flight = flightRef.current;
      if (flight) {
        if (physical === flight.targetPhysical) {
          // 动画到达目标页,结束导航过程并对外通知
          commitIndex(flight.targetLogical, true);
          flightRef.current = null;
        } else {
          // 动画途中静默跟随,不对外通知
          commitIndex(mapPhysicalToLogical(physical), false);
        }
      } else {
        const logical = mapPhysicalToLogical(physical);
        if (logical !== indexRef.current) {
          commitIndex(logical, true);
        }
      }
      if (
        infiniteRef.current &&
        !draggingRef.current &&
        (physical <= 0 || physical >= n + 1) &&
        Math.abs(offset - physical * axisSize) <= SNAP_EPSILON
      ) {
        canonicalizeRef.current();
      }
      refreshSettleTimer();
    },
    [mapPhysicalToLogical, commitIndex, refreshSettleTimer],
  );

  const handleScrollBeginDrag = useCallback(() => {
    draggingRef.current = true;
    // 用户接管滚动,结束可能存在的程序化导航过程
    resolveFlight(false);
  }, [resolveFlight]);

  const handleScrollEndDrag = useCallback(() => {
    draggingRef.current = false;
    // 拖拽结束时的兜底:原生端由动量事件校正,Web 端由停稳定时器吸附
    if (infiniteRef.current) scheduleCanonicalize();
    refreshSettleTimer();
  }, [scheduleCanonicalize, refreshSettleTimer]);

  const handleMomentumScrollEnd = useCallback(() => {
    draggingRef.current = false;
    resolveFlight(true);
    if (infiniteRef.current) canonicalizeRef.current();
  }, [resolveFlight]);

  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    const prev = sizeRef.current;
    if (Math.abs(width - prev.width) < 0.5 && Math.abs(height - prev.height) < 0.5) return;
    sizeRef.current = { width, height };
    setPageSize({ width, height });
  }, []);

  const hoverPauseEnabled = Platform.OS === 'web' && autoPlay && pauseOnHover && count > 1;
  const hoverPauseProps = useMemo<ViewProps>(() => {
    if (!hoverPauseEnabled) return {};
    return {
      onMouseEnter: () => {
        hoverRef.current = true;
      },
      onMouseLeave: () => {
        hoverRef.current = false;
      },
    } as unknown as ViewProps;
  }, [hoverPauseEnabled]);

  const scrollViewProps: UseCarouselResult['scrollViewProps'] = {
    ref: scrollRef,
    horizontal,
    pagingEnabled: true,
    scrollEnabled: count > 1,
    showsHorizontalScrollIndicator: false,
    showsVerticalScrollIndicator: false,
    scrollEventThrottle: 16,
    onScroll: handleScroll,
    onScrollBeginDrag: handleScrollBeginDrag,
    onScrollEndDrag: handleScrollEndDrag,
    onMomentumScrollEnd: handleMomentumScrollEnd,
    onLayout: handleLayout,
  };

  // 首次布局(或容器尺寸变化)后,无动画定位到当前物理页
  useLayoutEffect(() => {
    if (pageSize.width <= 0 || pageSize.height <= 0) return;
    readyRef.current = true;
    setReady(true);
    if (physicalRef.current < 0) physicalRef.current = physicalIndexOf(indexRef.current);
    scrollToPhysical(physicalRef.current, false);
  }, [pageSize, physicalIndexOf, scrollToPhysical]);

  // 受控模式:外部 index 变化时滚动到目标页(内部切换引起的 props 回显会被忽略)
  useLayoutEffect(() => {
    if (index === undefined) return;
    const n = countRef.current;
    if (n === 0) return;
    const target = clampIndex(index, n);
    if (target === lastCommittedRef.current) return;
    lastCommittedRef.current = target;
    commitIndex(target, false);
    const targetPhysical = physicalIndexOf(target);
    flightRef.current = { targetPhysical, targetLogical: target };
    scrollToPhysical(targetPhysical, true);
  }, [index, commitIndex, physicalIndexOf, scrollToPhysical]);

  // 数据数量变化:收敛索引并重新定位
  useEffect(() => {
    const clamped = clampIndex(indexRef.current, count);
    if (clamped !== indexRef.current) {
      indexRef.current = clamped;
      setActiveIndex(clamped);
    }
    flightRef.current = null;
    physicalRef.current = physicalIndexOf(clamped);
    if (readyRef.current) scrollToPhysical(physicalRef.current, false);
  }, [count, physicalIndexOf, scrollToPhysical]);

  // 自动播放:悬停(Web)或拖拽期间跳过 tick
  useEffect(() => {
    if (!autoPlay || count < 2) return undefined;
    const interval = Math.max(autoPlayInterval, MIN_AUTO_PLAY_INTERVAL);
    const timer = setInterval(() => {
      if (draggingRef.current || hoverRef.current) return;
      const n = countRef.current;
      if (n < 2) return;
      if (!infiniteRef.current && indexRef.current >= n - 1) {
        // 非 loop 模式播放到末页后回到首页
        goToRef.current(0, true);
        return;
      }
      goNextRef.current();
    }, interval);
    return () => clearInterval(timer);
  }, [autoPlay, autoPlayInterval, count]);

  // 卸载时清理兜底定时器
  useEffect(
    () => () => {
      if (canonicalTimerRef.current) clearTimeout(canonicalTimerRef.current);
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    },
    [],
  );

  return {
    activeIndex,
    ready,
    pageSize,
    goTo,
    goNext,
    goPrev,
    scrollViewProps,
    hoverPauseProps,
  };
}
