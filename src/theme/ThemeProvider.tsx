import React, { createContext, useContext, ReactNode } from 'react';
import { Theme, defaultTheme } from './theme';

// 主题上下文
const ThemeContext = createContext<Theme>(defaultTheme);

// ThemeProvider组件属性
export interface ThemeProviderProps {
  theme: Theme;
  children: ReactNode;
}

// ThemeProvider组件
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ theme, children }) => {
  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

// useTheme hook
export const useTheme = (): Theme => {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return theme;
};