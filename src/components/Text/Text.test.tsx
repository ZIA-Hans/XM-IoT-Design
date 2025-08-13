import React from 'react';
import { render } from '@testing-library/react-native';
import { Text } from './Text';
import { ThemeProvider } from '../../theme/ThemeProvider';

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('Text Component', () => {
  it('renders correctly with children', () => {
    const { getByText } = render(
      <TestWrapper>
        <Text>Hello World</Text>
      </TestWrapper>
    );
    
    expect(getByText('Hello World')).toBeTruthy();
  });

  it('renders with different variants', () => {
    const variants = ['h1', 'h2', 'h3', 'body1', 'body2', 'caption'] as const;
    
    variants.forEach(variant => {
      const { getByText } = render(
        <TestWrapper>
          <Text variant={variant}>{variant} text</Text>
        </TestWrapper>
      );
      
      expect(getByText(`${variant} text`)).toBeTruthy();
    });
  });

  it('renders with different weights', () => {
    const weights = ['regular', 'medium', 'bold'] as const;
    
    weights.forEach(weight => {
      const { getByText } = render(
        <TestWrapper>
          <Text weight={weight}>{weight} text</Text>
        </TestWrapper>
      );
      
      expect(getByText(`${weight} text`)).toBeTruthy();
    });
  });

  it('renders with custom color', () => {
    const { getByText } = render(
      <TestWrapper>
        <Text color="primary">Colored text</Text>
      </TestWrapper>
    );
    
    expect(getByText('Colored text')).toBeTruthy();
  });
});