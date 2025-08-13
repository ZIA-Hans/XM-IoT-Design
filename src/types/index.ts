// 导出所有组件类型
export type { ButtonProps } from '../components/Button/Button';
export type { TextProps } from '../components/Text/Text';
export type { ViewProps } from '../components/View/View';
export type { InputProps } from '../components/Input/Input';
export type { CardProps } from '../components/Card/Card';

// 通用类型定义
export interface ComponentBaseProps {
  testID?: string;
  style?: any;
}