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
    const { queryByText, UNSAFE_getByType } = render(
      <Button title="Test Button" onPress={mockOnPress} loading />
    );
    
    expect(UNSAFE_getByType('ActivityIndicator')).toBeTruthy();
    expect(queryByText('Test Button')).toBeNull();
  });

  it('is disabled when loading', () => {
    const { UNSAFE_getByType } = render(
      <Button title="Test Button" onPress={mockOnPress} loading />
    );
    
    const button = UNSAFE_getByType('TouchableOpacity');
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
    const { UNSAFE_getByType } = render(
      <Button title="Test Button" onPress={mockOnPress} variant="primary" />
    );
    
    const button = UNSAFE_getByType('TouchableOpacity');
    expect(button.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ backgroundColor: '#007AFF' })
      ])
    );
  });

  it('applies correct styles for outline variant', () => {
    const { UNSAFE_getByType } = render(
      <Button title="Test Button" onPress={mockOnPress} variant="outline" />
    );
    
    const button = UNSAFE_getByType('TouchableOpacity');
    expect(button.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ 
          backgroundColor: 'transparent',
          borderWidth: 1,
          borderColor: '#007AFF'
        })
      ])
    );
  });

  it('applies correct styles for different sizes', () => {
    const { UNSAFE_getByType: getSmallButton } = render(
      <Button title="Small" onPress={mockOnPress} size="small" />
    );
    const { UNSAFE_getByType: getLargeButton } = render(
      <Button title="Large" onPress={mockOnPress} size="large" />
    );
    
    const smallButton = getSmallButton('TouchableOpacity');
    const largeButton = getLargeButton('TouchableOpacity');
    
    expect(smallButton.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ minHeight: 32 })
      ])
    );
    expect(largeButton.props.style).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ minHeight: 52 })
      ])
    );
  });

  it('applies custom styles', () => {
    const customStyle = { backgroundColor: 'red' };
    const { UNSAFE_getByType } = render(
      <Button title="Test Button" onPress={mockOnPress} style={customStyle} />
    );
    
    const button = UNSAFE_getByType('TouchableOpacity');
    expect(button.props.style).toEqual(
      expect.arrayContaining([customStyle])
    );
  });
});