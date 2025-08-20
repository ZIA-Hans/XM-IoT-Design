import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View, Platform } from 'react-native';

// 简化的按钮属性类型
export interface ButtonProps {
  title?: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  fullWidth?: boolean;
  style?: any;
  testID?: string;
}

// 简化的颜色配置
const colors = {
  primary: '#007AFF',
  secondary: '#6C757D',
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
  disabled: '#E9ECEF',
  white: '#FFFFFF',
  text: '#212529',
  textSecondary: '#6C757D',
};

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  icon,
  fullWidth = false,
  style,
  testID,
  ...props
}) => {
  // 按钮样式计算
  const getButtonStyles = () => {
    const baseStyle = {
      borderRadius: 8,
      flexDirection: 'row' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      borderWidth: 1,
    };

    // 尺寸样式
    const sizeStyles = {
      small: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        minHeight: 32,
      },
      medium: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        minHeight: 40,
      },
      large: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        minHeight: 48,
      },
    };

    // 变体样式
    const variantStyles = {
      primary: {
        backgroundColor: disabled ? colors.disabled : colors.primary,
        borderColor: disabled ? colors.disabled : colors.primary,
      },
      secondary: {
        backgroundColor: 'transparent',
        borderColor: disabled ? colors.disabled : colors.primary,
      },
      success: {
        backgroundColor: disabled ? colors.disabled : colors.success,
        borderColor: disabled ? colors.disabled : colors.success,
      },
      warning: {
        backgroundColor: disabled ? colors.disabled : colors.warning,
        borderColor: disabled ? colors.disabled : colors.warning,
      },
      error: {
        backgroundColor: disabled ? colors.disabled : colors.error,
        borderColor: disabled ? colors.disabled : colors.error,
      },
    };

    return StyleSheet.flatten([
      baseStyle,
      sizeStyles[size],
      variantStyles[variant],
      fullWidth && { width: '100%' },
      // Web端特殊样式
      Platform.OS === 'web' && {
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        outline: 'none',
        transition: 'all 0.2s ease',
      },
      style,
    ]);
  };

  // 文本样式计算
  const getTextStyles = () => {
    const baseTextStyle = {
      fontWeight: '500' as const,
      textAlign: 'center' as const,
    };

    const sizeTextStyles = {
      small: { fontSize: 12 },
      medium: { fontSize: 14 },
      large: { fontSize: 16 },
    };

    const variantTextStyles = {
      primary: {
        color: disabled ? colors.textSecondary : colors.white,
      },
      secondary: {
        color: disabled ? colors.textSecondary : colors.primary,
      },
      success: {
        color: disabled ? colors.textSecondary : colors.white,
      },
      warning: {
        color: disabled ? colors.textSecondary : colors.white,
      },
      error: {
        color: disabled ? colors.textSecondary : colors.white,
      },
    };

    return StyleSheet.flatten([
      baseTextStyle,
      sizeTextStyles[size],
      variantTextStyles[variant],
    ]);
  };

  // 处理点击事件
  const handlePress = () => {
    if (!disabled && !loading) {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      style={getButtonStyles()}
      testID={testID}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'secondary' ? colors.primary : colors.white}
          style={{ marginRight: icon || title ? 8 : 0 }}
        />
      ) : (
        icon && (
          <View style={{ marginRight: title ? 8 : 0 }}>
            {icon}
          </View>
        )
      )}
      
      {title && (
        <Text style={getTextStyles()} numberOfLines={1}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};