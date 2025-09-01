import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Input from '../Input';

describe('Input Component', () => {
  const mockOnChangeText = jest.fn();

  beforeEach(() => {
    mockOnChangeText.mockClear();
  });

  it('renders correctly with default props', () => {
    const { getByDisplayValue } = render(
      <Input value="test value" onChangeText={mockOnChangeText} />
    );
    
    expect(getByDisplayValue('test value')).toBeTruthy();
  });

  it('renders label when provided', () => {
    const { getByText } = render(
      <Input 
        label="Test Label" 
        value="" 
        onChangeText={mockOnChangeText} 
      />
    );
    
    expect(getByText('Test Label')).toBeTruthy();
  });

  it('renders placeholder when provided', () => {
    const { getByPlaceholderText } = render(
      <Input 
        placeholder="Enter text" 
        value="" 
        onChangeText={mockOnChangeText} 
      />
    );
    
    expect(getByPlaceholderText('Enter text')).toBeTruthy();
  });

  it('calls onChangeText when text changes', () => {
    const { getByDisplayValue } = render(
      <Input value="" onChangeText={mockOnChangeText} />
    );
    
    fireEvent.changeText(getByDisplayValue(''), 'new text');
    expect(mockOnChangeText).toHaveBeenCalledWith('new text');
  });

  it('renders error message when error prop is provided', () => {
    const { getByText } = render(
      <Input 
        value="" 
        onChangeText={mockOnChangeText} 
        error="This field is required" 
      />
    );
    
    expect(getByText('This field is required')).toBeTruthy();
  });

  it('applies error styles when error is present', () => {
    const { getByDisplayValue } = render(
      <Input 
        value="" 
        onChangeText={mockOnChangeText} 
        error="Error message" 
      />
    );
    
    const input = getByDisplayValue('');
    expect(input).toHaveStyle({ borderColor: '#ff4444' });
  });

  it('handles secure text entry', () => {
    const { getByDisplayValue } = render(
      <Input 
        value="password" 
        onChangeText={mockOnChangeText} 
        secureTextEntry 
      />
    );
    
    const input = getByDisplayValue('password');
    expect(input.props.secureTextEntry).toBe(true);
  });

  it('handles different keyboard types', () => {
    const { getByDisplayValue } = render(
      <Input 
        value="" 
        onChangeText={mockOnChangeText} 
        keyboardType="email-address" 
      />
    );
    
    const input = getByDisplayValue('');
    expect(input.props.keyboardType).toBe('email-address');
  });

  it('handles multiline input', () => {
    const { getByDisplayValue } = render(
      <Input 
        value="multiline text" 
        onChangeText={mockOnChangeText} 
        multiline 
        numberOfLines={3}
      />
    );
    
    const input = getByDisplayValue('multiline text');
    expect(input.props.multiline).toBe(true);
    expect(input.props.numberOfLines).toBe(3);
  });

  it('applies disabled styles when not editable', () => {
    const { getByDisplayValue } = render(
      <Input 
        value="disabled" 
        onChangeText={mockOnChangeText} 
        editable={false} 
      />
    );
    
    const input = getByDisplayValue('disabled');
    expect(input).toHaveStyle({ 
      backgroundColor: '#f5f5f5',
      color: '#999'
    });
  });

  it('applies custom styles', () => {
    const customStyle = { marginTop: 20 };
    const { getByDisplayValue } = render(
      <Input 
        value="" 
        onChangeText={mockOnChangeText} 
        style={customStyle} 
      />
    );
    
    const container = getByDisplayValue('').parent?.parent;
    expect(container).toHaveStyle(customStyle);
  });
});