import React from 'react';
import { TextInput, StyleSheet, Platform, TextInputProps, View, Text } from 'react-native';
import { platformUtils } from '../../utils/platform';

// 简化的输入框属性类型
export interface InputProps extends TextInputProps {
  variant?: 'outlined' | 'filled';
  size?: 'small' | 'medium' | 'large';
  error?: boolean | string; // 支持boolean或错误消息字符串
  disabled?: boolean;
  label?: string; // 添加label属性
}

// 简化的颜色配置
const colors = {
  primary: '#007AFF',
  error: '#DC3545',
  border: '#DEE2E6',
  background: '#FFFFFF',
  surface: '#F8F9FA',
  text: '#212529',
  placeholder: '#6C757D',
  disabled: '#E9ECEF',
};

export const Input: React.FC<InputProps> = ({
  variant = 'outlined',
  size = 'medium',
  error = false,
  disabled = false,
  label,
  style,
  ...props
}) => {
  // 输入框样式计算
  const getInputStyles = () => {
    const baseStyle = {
      borderWidth: 1,
      borderRadius: 8,
      color: colors.text,
      fontSize: 16,
    };

    // 尺寸样式
    const sizeStyles = {
      small: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        fontSize: 14,
        minHeight: 36,
      },
      medium: {
        paddingVertical: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        minHeight: 44,
      },
      large: {
        paddingVertical: 16,
        paddingHorizontal: 20,
        fontSize: 18,
        minHeight: 52,
      },
    };

    // 变体样式
    const hasError = typeof error === 'string' ? true : error;
    const variantStyles = {
      outlined: {
        backgroundColor: colors.background,
        borderColor: hasError ? colors.error : colors.border,
      },
      filled: {
        backgroundColor: colors.surface,
        borderColor: 'transparent',
      },
    };

    // 禁用状态样式
    const disabledStyles = disabled ? {
      backgroundColor: colors.disabled,
      borderColor: colors.disabled,
      color: colors.placeholder,
    } : {};

    // 基础样式合并
    const combinedStyles = [
      baseStyle,
      sizeStyles[size],
      variantStyles[variant],
      disabledStyles,
      style,
    ];

    // Web端特殊样式 - 使用简化的平台检测
    if (platformUtils.isWeb) {
      combinedStyles.push({
        outline: 'none',
        transition: 'all 0.2s ease',
      } as any);
    }

    return StyleSheet.flatten(combinedStyles);
  };

  const errorMessage = typeof error === 'string' ? error : '';

  return (
    <View>
      {label && (
        <Text style={{ 
          fontSize: 14, 
          fontWeight: '500', 
          color: colors.text, 
          marginBottom: 8 
        }}>
          {label}
        </Text>
      )}
      <TextInput
        style={getInputStyles()}
        placeholderTextColor={colors.placeholder}
        editable={!disabled}
        {...props}
      />
      {errorMessage && (
        <Text style={{ 
          fontSize: 12, 
          color: colors.error, 
          marginTop: 4 
        }}>
          {errorMessage}
        </Text>
      )}
    </View>
  );
};