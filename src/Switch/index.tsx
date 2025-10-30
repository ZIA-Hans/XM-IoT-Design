import React, { useState, useEffect } from 'react';
import { 
  TouchableOpacity, 
  View, 
  Animated, 
  StyleSheet, 
  Platform,
  Easing 
} from 'react-native';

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
  style?: any;
  /** 测试标识 */
  testID?: string;
  /** 加载状态 */
  loading?: boolean;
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
}) => {
  // 内部状态管理（非受控模式）
  const [internalValue, setInternalValue] = useState(defaultValue);
  
  // 判断是否为受控模式
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  
  // 动画值
  const [animatedValue] = useState(new Animated.Value(currentValue ? 1 : 0));

  // 监听值变化，更新动画
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: currentValue ? 1 : 0,
      duration: 200,
      easing: Easing.bezier(0.4, 0.0, 0.2, 1),
      useNativeDriver: false,
    }).start();
  }, [currentValue, animatedValue]);

  /**
   * 获取尺寸配置
   */
  const getSizeConfig = () => {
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
    return sizeConfigs[size];
  };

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
   * 获取轨道样式
   */
  const getTrackStyle = () => {
    const sizeConfig = getSizeConfig();
    const colorConfig = getColorConfig();

    // 背景色动画
    const backgroundColor = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [colorConfig.inactiveColor, colorConfig.activeColor],
    });

    return StyleSheet.flatten([
      {
        width: sizeConfig.width,
        height: sizeConfig.height,
        borderRadius: sizeConfig.height / 2,
        backgroundColor,
        borderWidth: 1,
        borderColor: currentValue ? colorConfig.activeColor : colors.border,
        padding: sizeConfig.padding,
        justifyContent: 'center',
        // Web端特殊样式
        ...(Platform.OS === 'web' && {
          cursor: disabled || loading ? 'not-allowed' : 'pointer',
          transition: 'border-color 0.2s ease',
        }),
      },
      style,
    ]);
  };

  /**
   * 获取滑块样式
   */
  const getThumbStyle = () => {
    const sizeConfig = getSizeConfig();

    // 位置动画
    const translateX = animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0, sizeConfig.width - sizeConfig.thumbSize - sizeConfig.padding * 2],
    });

    // 阴影样式
    const shadowStyle = Platform.OS === 'web' 
      ? { 
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' 
        } 
      : {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 2,
          elevation: 3,
        };

    return {
      width: sizeConfig.thumbSize,
      height: sizeConfig.thumbSize,
      borderRadius: sizeConfig.thumbSize / 2,
      backgroundColor: colors.white,
      transform: [{ translateX }],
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

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      testID={testID}
      activeOpacity={0.8}
    >
      <Animated.View style={getTrackStyle()}>
        <Animated.View style={getThumbStyle()} />
      </Animated.View>
    </TouchableOpacity>
  );
};
