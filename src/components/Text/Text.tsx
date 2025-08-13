import React from 'react';
import { Text as RNText, StyleSheet, TextProps as RNTextProps } from 'react-native';

// 简化的文本属性类型
export interface TextProps extends RNTextProps {
  children: React.ReactNode;
  variant?: 'h1' | 'h2' | 'h3' | 'body1' | 'body2' | 'caption';
  color?: string;
  weight?: 'regular' | 'medium' | 'bold';
}

// 简化的颜色配置
const colors = {
  text: '#212529',
  textSecondary: '#6C757D',
  primary: '#007AFF',
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
};

export const Text: React.FC<TextProps> = ({
  children,
  variant = 'body1',
  color = 'text',
  weight = 'regular',
  style,
  ...props
}) => {
  // 变体样式
  const getVariantStyles = () => {
    const variantStyles = {
      h1: {
        fontSize: 32,
        lineHeight: 40,
        fontWeight: 'bold' as const,
      },
      h2: {
        fontSize: 24,
        lineHeight: 32,
        fontWeight: 'bold' as const,
      },
      h3: {
        fontSize: 20,
        lineHeight: 28,
        fontWeight: '600' as const,
      },
      body1: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: 'normal' as const,
      },
      body2: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: 'normal' as const,
      },
      caption: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: 'normal' as const,
      },
    };

    return variantStyles[variant];
  };

  // 字重样式
  const getWeightStyles = () => {
    const weightStyles = {
      regular: { fontWeight: 'normal' as const },
      medium: { fontWeight: '500' as const },
      bold: { fontWeight: 'bold' as const },
    };

    return weightStyles[weight];
  };

  // 合并样式
  const textStyles = StyleSheet.flatten([
    {
      color: colors[color as keyof typeof colors] || color,
    },
    getVariantStyles(),
    getWeightStyles(),
    style,
  ]);

  return (
    <RNText style={textStyles} {...props}>
      {children}
    </RNText>
  );
};