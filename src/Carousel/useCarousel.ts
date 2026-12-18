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
/** 程序化动画导航超时(毫秒):动画被打断且不再有事件时,超时后按实际位置收尾 */
const FLIGHT_TIMEOUT_MS = 2000;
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
  startedAt: number;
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
  // physicalRef 是否可视为实际位置:由滚动事件或非动画(确定性)定位写入时为 true;
  // 程序化动画导航刚启动时写入的是乐观目标值,此时为 false,接管/收尾需改用最近观测偏移推算
  const physicalConfirmedRef = useRef(false);
  // 最近一次被确认(事件观测或确定性定位)的物理页;
  // 动画导航尚无任何滚动事件时,它就是动画的出发位置,可作为实际位置的兜底
  const lastConfirmedPhysicalRef = useRef(-1);
  // 物理位置写入序号:用于比较"最近观测偏移"与"最近确定性定位"哪个更新,
  // 避免无动画跳转后仍按过期的观测偏移推算实际位置
  const positionSeqRef = useRef(0);
  const eventSeqRef = useRef(0);
  const deterministicSeqRef = useRef(0);
  // 动画导航进行中收到的前进/后退命令累计值(±步数):
  // 排队等当前导航停稳后继续执行,避免中途按中途位置重算目标导致跳页或横跨整列
  const pendingStepRef = useRef(0);
  const flightRef = useRef<Flight | null>(null);
  const draggingRef = useRef(false);
  const hoverRef = useRef(false);
  const offsetRef = useRef<number | null>(null);
  const sizeRef = useRef({ width: 0, height: 0 });
  const readyRef = useRef(false);
  const canonicalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canonicalRetryRef = useRef(0);
  // 最近一次对外通知的索引;初始值取初始索引,避免挂载后首次 goTo(当前页) 触发多余的 onChange
  const lastCommittedRef = useRef<number>(activeIndex);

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

  /** 当前实际物理页:动画导航途中 physicalRef 是乐观目标值,此时改用最近观测到的偏移推算 */
  const currentPhysical = useCallback(() => {
    if (physicalConfirmedRef.current) return physicalRef.current;
    const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
    const offset = offsetRef.current;
    // 仅当观测偏移比最近一次确定性定位更新时才可信,
    // 否则(如无动画跳转刚发生、事件尚未派发)按确定性定位的位置计算
    if (
      eventSeqRef.current > deterministicSeqRef.current &&
      offset !== null &&
      axisSize > 0
    ) {
      return Math.round(offset / axisSize);
    }
    // 动画尚未产生任何滚动事件:实际位置取动画出发前的确定位置(未定位时为 -1)
    return lastConfirmedPhysicalRef.current;
  }, []);

  /** 滚动到指定物理页;未完成布局时仅记录目标,等布局后再定位 */
  const scrollToPhysical = useCallback((physical: number, animated: boolean) => {
    positionSeqRef.current += 1;
    if (animated) {
      // 动画目标要等滚动事件确认;确认前若被接管/超时收尾,实际位置取出发前的确定位置
      if (physicalConfirmedRef.current) lastConfirmedPhysicalRef.current = physicalRef.current;
    } else {
      // 非动画定位是确定性的,写入即可视为实际位置
      deterministicSeqRef.current = positionSeqRef.current;
      lastConfirmedPhysicalRef.current = physical;
    }
    physicalRef.current = physical;
    physicalConfirmedRef.current = !animated;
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

  /** 清除当前程序化导航状态及其超时兜底定时器 */
  const clearFlight = useCallback(() => {
    flightRef.current = null;
    if (flightTimerRef.current) {
      clearTimeout(flightTimerRef.current);
      flightTimerRef.current = null;
    }
  }, []);

  const resolveFlightRef = useRef<(emitActual: boolean) => void>(() => {});
  // 排队的前进/后退命令执行器;定义在 goNext/goPrev 之后,经 ref 供提前收尾时调用
  const runPendingStepRef = useRef<() => void>(() => {});

  /** 结束当前的程序化动画导航 */
  const resolveFlight = useCallback(
    (emitActual: boolean) => {
      const flight = flightRef.current;
      if (!flight) return;
      const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
      const offset = offsetRef.current;
      const atTarget =
        offset !== null &&
        axisSize > 0 &&
        Math.abs(offset - flight.targetPhysical * axisSize) <= SNAP_EPSILON;
      if (!atTarget && emitActual) {
        // 尚未滚到目标页:保留导航过程,等它自然完成;
        // 超时(动画被打断且不再有滚动事件)后按实际位置收尾
        if (Date.now() - flight.startedAt > FLIGHT_TIMEOUT_MS) {
          clearFlight();
          // 收尾按实际位置计算:动画途中 physicalRef 是乐观目标值,不能直接采用;
          // 布局前开始的导航从未实际滚动过(无任何已确认位置),此时保留目标页
          let physical = currentPhysical();
          if (physical < 0) physical = flight.targetPhysical;
          positionSeqRef.current += 1;
          deterministicSeqRef.current = positionSeqRef.current;
          physicalRef.current = physical;
          physicalConfirmedRef.current = true;
          lastConfirmedPhysicalRef.current = physical;
          commitIndex(mapPhysicalToLogical(physical), true);
          runPendingStepRef.current();
        }
        return;
      }
      clearFlight();
      if (emitActual) {
        commitIndex(flight.targetLogical, true);
        runPendingStepRef.current();
      } else {
        // 用户接管滚动:排队中的前进/后退命令作废
        pendingStepRef.current = 0;
      }
    },
    [clearFlight, mapPhysicalToLogical, commitIndex, currentPhysical],
  );
  resolveFlightRef.current = resolveFlight;

  /** 开启一次程序化动画导航;即使后续不再有滚动事件,也会在超时后按实际位置收尾 */
  const beginFlight = useCallback((targetPhysical: number, targetLogical: number) => {
    if (flightTimerRef.current) clearTimeout(flightTimerRef.current);
    flightRef.current = { targetPhysical, targetLogical, startedAt: Date.now() };
    flightTimerRef.current = setTimeout(() => {
      flightTimerRef.current = null;
      resolveFlightRef.current(true);
    }, FLIGHT_TIMEOUT_MS + 50);
  }, []);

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
      const targetPhysical = physicalIndexOf(target);
      const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
      const offset = offsetRef.current;
      const alreadyAtTarget =
        physicalRef.current === targetPhysical &&
        (offset === null ||
          axisSize <= 0 ||
          Math.abs(offset - targetPhysical * axisSize) <= SNAP_EPSILON);
      commitIndex(target, true);
      // 直接跳转取代排队中的前进/后退命令
      pendingStepRef.current = 0;
      if (!animated || alreadyAtTarget) {
        // 无动画跳转或已在目标页中心:不启动导航过程,并清掉可能残留的旧导航
        clearFlight();
        scrollToPhysical(targetPhysical, false);
        return;
      }
      // 视图停在首尾克隆页上时,先无动画校正到内容相同的规范页(视觉无跳变)再动画前往目标,
      // 避免动画从克隆页出发横跨整列页面(与 goNext/goPrev 的处理一致)
      if (infiniteRef.current && !flightRef.current) {
        const current = currentPhysical();
        if (current >= 0) {
          const canonical = canonicalPhysicalOf(current);
          if (canonical !== current) scrollToPhysical(canonical, false);
        }
      }
      beginFlight(targetPhysical, target);
      scrollToPhysical(targetPhysical, true);
    },
    [
      commitIndex,
      physicalIndexOf,
      beginFlight,
      clearFlight,
      scrollToPhysical,
      canonicalPhysicalOf,
      currentPhysical,
    ],
  );

  const goNext = useCallback(() => {
    const n = countRef.current;
    if (n < 2) return;
    if (!infiniteRef.current) {
      const cur = indexRef.current;
      if (cur < n - 1) {
        commitIndex(cur + 1, true);
        beginFlight(cur + 1, cur + 1);
        scrollToPhysical(cur + 1, true);
      }
      return;
    }
    // loop:以当前实际物理位置为基准向前进一页(可能进入首部克隆页),停稳后再校正回规范页;
    // 若正停在首尾克隆页上,先无动画校正到内容相同的规范页(视觉无跳变)再前进,
    // 避免动画从克隆页出发横跨整列页面;
    // 若上一次动画导航尚未停稳,本次命令排队累计,待其停稳后继续(快速连按等价于连续多步)
    if (flightRef.current) {
      pendingStepRef.current = Math.min(pendingStepRef.current + 1, n);
      return;
    }
    const current = currentPhysical();
    const canonical = current >= 0 ? canonicalPhysicalOf(current) : physicalIndexOf(indexRef.current);
    const targetPhysical = canonical + 1;
    const targetLogical = mapPhysicalToLogical(targetPhysical);
    commitIndex(targetLogical, true);
    beginFlight(targetPhysical, targetLogical);
    if (canonical !== current) scrollToPhysical(canonical, false);
    scrollToPhysical(targetPhysical, true);
    if (targetPhysical >= n + 1) scheduleCanonicalize();
  }, [mapPhysicalToLogical, physicalIndexOf, canonicalPhysicalOf, scheduleCanonicalize, beginFlight, commitIndex, scrollToPhysical, currentPhysical]);

  const goPrev = useCallback(() => {
    const n = countRef.current;
    if (n < 2) return;
    if (!infiniteRef.current) {
      const cur = indexRef.current;
      if (cur > 0) {
        commitIndex(cur - 1, true);
        beginFlight(cur - 1, cur - 1);
        scrollToPhysical(cur - 1, true);
      }
      return;
    }
    // loop:以当前实际物理位置为基准向后退一页(可能进入尾部克隆页),停稳后再校正回规范页;
    // 若正停在首尾克隆页上,先无动画校正到内容相同的规范页(视觉无跳变)再后退,
    // 避免动画从克隆页出发横跨整列页面;
    // 若上一次动画导航尚未停稳,本次命令排队累计,待其停稳后继续(快速连按等价于连续多步)
    if (flightRef.current) {
      pendingStepRef.current = Math.max(pendingStepRef.current - 1, -n);
      return;
    }
    const current = currentPhysical();
    const canonical = current >= 0 ? canonicalPhysicalOf(current) : physicalIndexOf(indexRef.current);
    const targetPhysical = canonical - 1;
    const targetLogical = mapPhysicalToLogical(targetPhysical);
    commitIndex(targetLogical, true);
    beginFlight(targetPhysical, targetLogical);
    if (canonical !== current) scrollToPhysical(canonical, false);
    scrollToPhysical(targetPhysical, true);
    if (targetPhysical <= 0) scheduleCanonicalize();
  }, [mapPhysicalToLogical, physicalIndexOf, canonicalPhysicalOf, scheduleCanonicalize, beginFlight, commitIndex, scrollToPhysical, currentPhysical]);

  // 自动播放的定时器里通过 ref 调用最新的导航方法,避免闭包过期
  const goNextRef = useRef(goNext);
  const goPrevRef = useRef(goPrev);
  const goToRef = useRef(goTo);
  goNextRef.current = goNext;
  goPrevRef.current = goPrev;
  goToRef.current = goTo;

  /** 执行排队中的前进/后退命令(动画导航停稳后调用);每次只执行一步,剩余步数留待后续停稳继续链式执行 */
  const runPendingStep = useCallback(() => {
    const step = pendingStepRef.current;
    if (step === 0) return;
    pendingStepRef.current = step > 0 ? step - 1 : step + 1;
    if (step > 0) goNextRef.current();
    else goPrevRef.current();
  }, []);
  runPendingStepRef.current = runPendingStep;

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
      positionSeqRef.current += 1;
      eventSeqRef.current = positionSeqRef.current;
      physicalRef.current = physical;
      physicalConfirmedRef.current = true;
      lastConfirmedPhysicalRef.current = physical;
      const flight = flightRef.current;
      if (flight) {
        // 只有实际滚动位置到达目标页中心才算完成,避免动画半途就解除保护
        const atTarget = Math.abs(offset - flight.targetPhysical * axisSize) <= SNAP_EPSILON;
        if (atTarget) {
          commitIndex(flight.targetLogical, true);
          clearFlight();
        }
        // 动画途中保持目标索引,不跟随中间物理页更新状态或对外通知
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
      // 本次事件若使动画导航停稳(且已完成克隆页校正),继续执行排队中的前进/后退命令
      if (pendingStepRef.current !== 0 && !flightRef.current && !draggingRef.current) {
        runPendingStep();
      }
    },
    [mapPhysicalToLogical, commitIndex, clearFlight, refreshSettleTimer, runPendingStep],
  );

  const handleScrollBeginDrag = useCallback(() => {
    draggingRef.current = true;
    // 用户接管滚动,结束可能存在的程序化导航过程;
    // 接管时以最近观测到的实际位置为准(动画导航刚启动时 physicalRef 是乐观目标值),
    // 并立即同步给外部,避免拖拽未跨页时父组件状态一直停留在旧值
    resolveFlight(false);
    const physical = currentPhysical();
    positionSeqRef.current += 1;
    deterministicSeqRef.current = positionSeqRef.current;
    physicalRef.current = physical;
    physicalConfirmedRef.current = true;
    lastConfirmedPhysicalRef.current = physical;
    commitIndex(mapPhysicalToLogical(physical), true);
  }, [resolveFlight, commitIndex, mapPhysicalToLogical, currentPhysical]);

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

  // 首次布局、容器尺寸变化或方向切换后,无动画定位到当前物理页
  useLayoutEffect(() => {
    if (pageSize.width <= 0 || pageSize.height <= 0) return;
    readyRef.current = true;
    setReady(true);
    clearFlight();
    if (physicalRef.current < 0) physicalRef.current = physicalIndexOf(indexRef.current);
    scrollToPhysical(physicalRef.current, false);
  }, [pageSize, horizontal, clearFlight, physicalIndexOf, scrollToPhysical]);

  // 受控模式:外部 index 变化(或数据数量变化导致目标页收敛)时滚动到目标页;
  // 内部切换引起的 props 回显(indexRef 已与目标一致)会被忽略
  useLayoutEffect(() => {
    if (index === undefined) return;
    const n = countRef.current;
    if (n === 0) return;
    const target = clampIndex(index, n);
    // 逻辑索引与回调基线一致时通常是内部切换引起的 props 回显,直接忽略;
    // 但视图尚未定位时(首次布局前、数据清空后恢复)不能忽略,否则恢复后会显示错误页
    if (
      physicalRef.current >= 0 &&
      target === lastCommittedRef.current &&
      target === indexRef.current
    ) {
      return;
    }
    // 记录外部受控值,避免之后切回该页时被误判为回显而丢弃 onChange
    lastCommittedRef.current = target;
    commitIndex(target, false);
    const targetPhysical = physicalIndexOf(target);
    const axisSize = horizontalRef.current ? sizeRef.current.width : sizeRef.current.height;
    const offset = offsetRef.current;
    const atTarget =
      offset !== null &&
      axisSize > 0 &&
      Math.abs(offset - targetPhysical * axisSize) <= SNAP_EPSILON;
    if (atTarget || physicalRef.current < 0) {
      // 已停在目标页中心,或视图尚未定位(数据刚恢复、ScrollView 重新挂载):
      // 直接落到目标页,不做动画
      clearFlight();
      scrollToPhysical(targetPhysical, false);
      return;
    }
    beginFlight(targetPhysical, target);
    scrollToPhysical(targetPhysical, true);
  }, [index, count, commitIndex, physicalIndexOf, beginFlight, clearFlight, scrollToPhysical]);

  // 数据数量变化:收敛索引并重新定位(受控模式的对齐由上面的 effect 负责)
  useEffect(() => {
    if (count === 0) {
      // 数据清空后 ScrollView 已卸载:结束进行中的导航并作废当前物理位置,
      // 等数据恢复后(即使尺寸不变、ScrollView 重新挂载)再由布局/受控/数量 effect
      // 重新定位到保留的页码
      clearFlight();
      pendingStepRef.current = 0;
      positionSeqRef.current += 1;
      deterministicSeqRef.current = positionSeqRef.current;
      physicalRef.current = -1;
      physicalConfirmedRef.current = false;
      lastConfirmedPhysicalRef.current = -1;
      offsetRef.current = null;
      draggingRef.current = false;
      return;
    }
    if (index !== undefined) return;
    const clamped = clampIndex(indexRef.current, count);
    if (clamped !== indexRef.current) {
      indexRef.current = clamped;
      setActiveIndex(clamped);
      // 回调基线与收敛后的页码保持一致:数据恢复后再次导航到该页时仍能正常触发 onChange
      lastCommittedRef.current = clamped;
    }
    clearFlight();
    pendingStepRef.current = 0;
    physicalRef.current = physicalIndexOf(clamped);
    physicalConfirmedRef.current = true;
    if (readyRef.current) scrollToPhysical(physicalRef.current, false);
  }, [index, count, clearFlight, physicalIndexOf, scrollToPhysical]);

  // loop 开关变化:克隆页结构变化,按当前逻辑页无动画重新定位(受控/非受控都适用)
  useLayoutEffect(() => {
    if (!readyRef.current) return; // 首帧定位由布局 effect 负责
    clearFlight();
    pendingStepRef.current = 0;
    physicalRef.current = physicalIndexOf(indexRef.current);
    scrollToPhysical(physicalRef.current, false);
  }, [infinite, clearFlight, physicalIndexOf, scrollToPhysical]);

  // 自动播放:悬停(Web)或拖拽期间跳过 tick
  useEffect(() => {
    if (!autoPlay || count < 2) return undefined;
    const interval = Math.max(autoPlayInterval, MIN_AUTO_PLAY_INTERVAL);
    const timer = setInterval(() => {
      if (draggingRef.current || hoverRef.current || flightRef.current) return;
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
      if (flightTimerRef.current) clearTimeout(flightTimerRef.current);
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
