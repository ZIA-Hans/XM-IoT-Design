import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  TouchableOpacity,
  View,
  Animated,
  StyleSheet,
  Platform,
  Easing,
  I18nManager,
} from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

/**
 * Switch 开关组件属性接口
 */
export interface SwitchProps {
  /** 开关状态，受控模式 */
  value?: boolean;
  /** 默认开关状态，非受控模式 */
  defaultValue?: boolean;
  /** 状态变化回调 */
  onChange?: (value: boolean) => void;
  /** 是否禁用 */
  disabled?: boolean;
  /** 尺寸大小 */
  size?: 'small' | 'medium' | 'large';
  /** 颜色变体 */
  variant?: 'primary' | 'success' | 'warning' | 'error';
  /** 自定义样式 */
  style?: StyleProp<ViewStyle>;
  /** 测试标识 */
  testID?: string;
  /** 加载状态 */
  loading?: boolean;
  /** 无障碍标签，供读屏软件朗读 */
  accessibilityLabel?: string;
}

/**
 * 颜色配置
 */
const colors = {
  primary: '#007AFF',
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
  disabled: '#E9ECEF',
  background: '#F8F9FA',
  white: '#FFFFFF',
  border: '#DEE2E6',
};

/**
 * 轨道边框宽度
 */
const BORDER_WIDTH = 1;

/**
 * 尺寸配置
 */
const sizeConfigs = {
  small: {
    width: 36,
    height: 20,
    thumbSize: 16,
    padding: 2,
  },
  medium: {
    width: 44,
    height: 24,
    thumbSize: 20,
    padding: 2,
  },
  large: {
    width: 52,
    height: 28,
    thumbSize: 24,
    padding: 2,
  },
};

/**
 * 判断当前是否处于 RTL 布局
 * Web 端读取文档方向（react-native-web 0.19 未实现 I18nManager.isRTL）
 */
const getIsRTL = () => {
  if (Platform.OS === 'web') {
    if (typeof document === 'undefined') {
      return false;
    }
    return (
      document.documentElement.dir === 'rtl' ||
      getComputedStyle(document.documentElement).direction === 'rtl'
    );
  }
  return I18nManager.isRTL;
};

/**
 * Switch 开关组件
 *
 * 支持受控和非受控模式，提供平滑的动画效果和多种样式变体
 * 完全兼容 React 和 React Native 平台
 */
export const Switch: React.FC<SwitchProps> = ({
  value,
  defaultValue = false,
  onChange,
  disabled = false,
  size = 'medium',
  variant = 'primary',
  style,
  testID,
  loading = false,
  accessibilityLabel,
}) => {
  // 内部状态管理（非受控模式）
  const [internalValue, setInternalValue] = useState(defaultValue);

  // 判断是否为受控模式
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  // 动画值（使用 ref 保持实例稳定，避免每次渲染重复创建）
  const animatedValueRef = useRef<Animated.Value | null>(null);
  if (animatedValueRef.current === null) {
    animatedValueRef.current = new Animated.Value(currentValue ? 1 : 0);
  }
  const animatedValue = animatedValueRef.current;

  // 受控模式下同步内部状态，确保切换为非受控模式时状态连续
  useEffect(() => {
    if (isControlled) {
      setInternalValue(currentValue);
    }
  }, [currentValue, isControlled]);

  // 监听值变化，更新动画
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: currentValue ? 1 : 0,
      duration: 200,
      easing: Easing.bezier(0.4, 0.0, 0.2, 1),
      // Web 端没有原生动画驱动；原生端仅动画 opacity 与 transform，可使用原生驱动
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [currentValue, animatedValue]);

  // 当前布局方向与滑块位移参数
  const isRTL = getIsRTL();
  const sizeConfig = sizeConfigs[size];
  const thumbInset = BORDER_WIDTH + sizeConfig.padding;
  // 计入轨道边框宽度，避免滑块位移后压到边框
  const thumbTravel = Math.max(
    0,
    sizeConfig.width - sizeConfig.thumbSize - thumbInset * 2
  );

  // 滑块位移动画节点（参数稳定时复用，避免每次渲染重新创建原生动画节点）
  const thumbTranslateX = useMemo(() => {
    const translateXRaw = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0, thumbTravel],
    });
    return isRTL ? Animated.multiply(translateXRaw, -1) : translateXRaw;
  }, [animatedValue, isRTL, thumbTravel]);

  /**
   * 获取尺寸配置
   */
  const getSizeConfig = () => sizeConfigs[size];

  /**
   * 获取颜色配置
   */
  const getColorConfig = () => {
    if (disabled) {
      return {
        activeColor: colors.disabled,
        inactiveColor: colors.background,
      };
    }

    const colorConfigs = {
      primary: {
        activeColor: colors.primary,
        inactiveColor: colors.background,
      },
      success: {
        activeColor: colors.success,
        inactiveColor: colors.background,
      },
      warning: {
        activeColor: colors.warning,
        inactiveColor: colors.background,
      },
      error: {
        activeColor: colors.error,
        inactiveColor: colors.background,
      },
    };
    return colorConfigs[variant];
  };

  /**
   * 获取轨道容器样式
   */
  const getTrackStyle = () => {
    const sizeConfig = getSizeConfig();

    return StyleSheet.flatten([
      {
        width: sizeConfig.width,
        height: sizeConfig.height,
        borderRadius: sizeConfig.height / 2,
        position: 'relative' as const,
        // Web端特殊样式
        ...(Platform.OS === 'web' && {
          cursor: disabled || loading ? 'not-allowed' : 'pointer',
        }),
      },
      style,
    ]);
  };

  /**
   * 获取轨道层公共样式
   */
  const getTrackLayerBaseStyle = () => {
    const sizeConfig = getSizeConfig();

    return {
      position: 'absolute' as const,
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      borderRadius: sizeConfig.height / 2,
      borderWidth: BORDER_WIDTH,
    };
  };

  /**
   * 获取未激活轨道层样式
   */
  const getInactiveTrackStyle = () => {
    const colorConfig = getColorConfig();

    return {
      ...getTrackLayerBaseStyle(),
      borderColor: colors.border,
      backgroundColor: colorConfig.inactiveColor,
    };
  };

  /**
   * 获取激活轨道层样式
   * 通过透明度过渡同时实现背景色与边框色的平滑动画，且兼容原生驱动
   */
  const getActiveTrackStyle = () => {
    const colorConfig = getColorConfig();

    return {
      ...getTrackLayerBaseStyle(),
      borderColor: colorConfig.activeColor,
      backgroundColor: colorConfig.activeColor,
    };
  };

  /**
   * 获取滑块样式
   */
  const getThumbStyle = () => {
    // 阴影样式
    const shadowStyle = Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
        }
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 2,
          elevation: 3,
        };

    return {
      position: 'absolute' as const,
      top: (sizeConfig.height - sizeConfig.thumbSize) / 2,
      // 原生端 RTL 下由 RN 自动将 left 映射为 start，Web 端需要手动镜像物理位置
      left:
        Platform.OS === 'web' && isRTL
          ? sizeConfig.width - sizeConfig.thumbSize - thumbInset
          : thumbInset,
      width: sizeConfig.thumbSize,
      height: sizeConfig.thumbSize,
      borderRadius: sizeConfig.thumbSize / 2,
      backgroundColor: colors.white,
      transform: [{ translateX: thumbTranslateX }],
      ...shadowStyle,
    };
  };

  /**
   * 处理点击事件
   */
  const handlePress = () => {
    if (disabled || loading) return;

    const newValue = !currentValue;

    // 非受控模式更新内部状态
    if (!isControlled) {
      setInternalValue(newValue);
    }

    // 触发回调
    onChange?.(newValue);
  };

  // react-native-web 0.19 不再将 accessibilityState 映射为 ARIA 属性，Web 端显式提供 aria-* 状态
  const webAccessibilityProps =
    Platform.OS === 'web'
      ? ({
          'aria-checked': !!currentValue,
          'aria-disabled': disabled || loading,
          'aria-busy': loading,
        } as Record<string, boolean>)
      : {};

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      testID={testID}
      activeOpacity={0.8}
      accessibilityRole="switch"
      accessibilityState={{
        checked: !!currentValue,
        disabled: disabled || loading,
        busy: loading,
      }}
      accessibilityLabel={accessibilityLabel}
      {...webAccessibilityProps}
    >
      <View style={getTrackStyle()}>
        <View style={getInactiveTrackStyle()} />
        <Animated.View
          style={[getActiveTrackStyle(), { opacity: animatedValue }]}
        />
        <Animated.View style={getThumbStyle()} />
      </View>
    </TouchableOpacity>
  );
};
