import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Button from '../Button';

describe('Button Component', () => {
  const mockOnPress = jest.fn();

  beforeEach(() => {
    mockOnPress.mockClear();
  });

  it('renders correctly with default props', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} />
    );
    
    expect(getByText('Test Button')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} />
    );
    
    fireEvent.press(getByText('Test Button'));
    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  it('renders loading state correctly', () => {
    const { getByTestId, queryByText } = render(
      <Button title="Test Button" onPress={mockOnPress} loading />
    );
    
    expect(getByTestId('activity-indicator')).toBeTruthy();
    expect(queryByText('Test Button')).toBeNull();
  });

  it('is disabled when loading', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} loading />
    );
    
    const button = getByText('Test Button').parent;
    fireEvent.press(button);
    expect(mockOnPress).not.toHaveBeenCalled();
  });

  it('is disabled when disabled prop is true', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} disabled />
    );
    
    fireEvent.press(getByText('Test Button'));
    expect(mockOnPress).not.toHaveBeenCalled();
  });

  it('applies correct styles for primary variant', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} variant="primary" />
    );
    
    const button = getByText('Test Button').parent;
    expect(button).toHaveStyle({ backgroundColor: '#007AFF' });
  });

  it('applies correct styles for outline variant', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} variant="outline" />
    );
    
    const button = getByText('Test Button').parent;
    expect(button).toHaveStyle({ 
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#007AFF'
    });
  });

  it('applies correct styles for different sizes', () => {
    const { getByText: getSmall } = render(
      <Button title="Small" onPress={mockOnPress} size="small" />
    );
    const { getByText: getLarge } = render(
      <Button title="Large" onPress={mockOnPress} size="large" />
    );
    
    const smallButton = getSmall('Small').parent;
    const largeButton = getLarge('Large').parent;
    
    expect(smallButton).toHaveStyle({ minHeight: 32 });
    expect(largeButton).toHaveStyle({ minHeight: 52 });
  });

  it('applies custom styles', () => {
    const customStyle = { backgroundColor: 'red' };
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} style={customStyle} />
    );
    
    const button = getByText('Test Button').parent;
    expect(button).toHaveStyle(customStyle);
  });
});