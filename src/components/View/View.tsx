import React from 'react';
import { View as RNView, StyleSheet, ViewProps as RNViewProps } from 'react-native';

// 简化的View属性类型
export interface ViewProps extends RNViewProps {
  children?: React.ReactNode;
  padding?: number | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  margin?: number | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  background?: string;
  borderRadius?: number | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

// 简化的间距配置
const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

// 简化的圆角配置
const borderRadius = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
};

// 简化的颜色配置
const colors = {
  background: '#FFFFFF',
  surface: '#F8F9FA',
  primary: '#007AFF',
  secondary: '#6C757D',
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
};

export const View: React.FC<ViewProps> = ({
  children,
  padding,
  margin,
  background,
  borderRadius: borderRadiusProp,
  style,
  ...props
}) => {
  // 构建样式
  const getViewStyles = () => {
    const baseStyle: any = {};

    // 内边距
    if (padding !== undefined) {
      const paddingValue = typeof padding === 'number' ? padding : spacing[padding];
      baseStyle.padding = paddingValue;
    }

    // 外边距
    if (margin !== undefined) {
      const marginValue = typeof margin === 'number' ? margin : spacing[margin];
      baseStyle.margin = marginValue;
    }

    // 背景色
    if (background !== undefined) {
      baseStyle.backgroundColor = colors[background as keyof typeof colors] || background;
    }

    // 边框圆角
    if (borderRadiusProp !== undefined) {
      baseStyle.borderRadius = typeof borderRadiusProp === 'number' 
        ? borderRadiusProp 
        : borderRadius[borderRadiusProp];
    }

    return baseStyle;
  };

  const viewStyles = StyleSheet.flatten([
    getViewStyles(),
    style,
  ]);

  return (
    <RNView style={viewStyles} {...props}>
      {children}
    </RNView>
  );
};