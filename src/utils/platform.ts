import { Platform } from 'react-native';

// 平台检测工具类型
export interface PlatformUtils {
  isWeb: boolean;
  isIOS: boolean;
  isAndroid: boolean;
  current: 'web' | 'ios' | 'android';
}

// 平台检测工具
export const platformUtils: PlatformUtils = {
  isWeb: Platform.OS === 'web',
  isIOS: Platform.OS === 'ios',
  isAndroid: Platform.OS === 'android',
  current: Platform.OS as 'web' | 'ios' | 'android',
};

// 平台特定样式选择器（保留常用功能）
export const platformSelect = <T>(values: {
  ios?: T;
  android?: T;
  web?: T;
  default?: T;
}): T | undefined => {
  return Platform.select(values);
};