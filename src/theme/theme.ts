import { lightColors, darkColors } from './colors';

// 主题接口定义
export interface Theme {
  colors: typeof lightColors;
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: {
    h1: { fontSize: number; fontWeight: string };
    h2: { fontSize: number; fontWeight: string };
    h3: { fontSize: number; fontWeight: string };
    body1: { fontSize: number; fontWeight: string };
    body2: { fontSize: number; fontWeight: string };
    caption: { fontSize: number; fontWeight: string };
  };
}

// 共用的间距和样式
const commonTheme = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    xs: 2,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  typography: {
    h1: { fontSize: 32, fontWeight: 'bold' },
    h2: { fontSize: 28, fontWeight: 'bold' },
    h3: { fontSize: 24, fontWeight: 'bold' },
    body1: { fontSize: 16, fontWeight: 'normal' },
    body2: { fontSize: 14, fontWeight: 'normal' },
    caption: { fontSize: 12, fontWeight: 'normal' },
  },
};

// 默认主题（浅色）
export const defaultTheme: Theme = {
  colors: lightColors,
  ...commonTheme,
};

// 深色主题
export const darkTheme: Theme = {
  colors: darkColors,
  ...commonTheme,
};