import React from 'react';
import { View, StyleSheet, ViewProps, Platform } from 'react-native';
import { platformUtils } from '../../utils/platform';

// 简化的卡片属性类型
export interface CardProps extends ViewProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined';
  padding?: number | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  elevation?: number; // 添加elevation属性支持
}

// 简化的间距配置
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// 简化的颜色配置
const colors = {
  background: '#FFFFFF',
  border: '#DEE2E6',
  shadow: '#000000',
};

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'md',
  elevation,
  style,
  ...props
}) => {
  // 卡片样式计算
  const getCardStyles = () => {
    const baseStyle = {
      backgroundColor: colors.background,
      borderRadius: 12,
      overflow: 'hidden' as const,
    };

    // 内边距
    const paddingValue = typeof padding === 'number' ? padding : spacing[padding];
    const paddingStyle = {
      padding: paddingValue,
    };

    // 变体样式 - 使用简化的平台检测
    const variantStyles = {
      elevated: platformUtils.isWeb ? {
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' as any,
      } : {
        shadowColor: colors.shadow,
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
      },
      outlined: {
        borderWidth: 1,
        borderColor: colors.border,
      },
    };

    return StyleSheet.flatten([
      baseStyle,
      paddingStyle,
      variantStyles[variant],
      style,
    ]);
  };

  return (
    <View style={getCardStyles()} {...props}>
      {children}
    </View>
  );
};