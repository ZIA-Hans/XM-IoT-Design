import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Web端入口
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
} else {
  console.error('找不到根节点 #root');
}