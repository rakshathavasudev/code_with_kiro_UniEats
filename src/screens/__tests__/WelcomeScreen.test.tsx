import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import WelcomeScreen from '../WelcomeScreen';

// Mock navigation
const mockNavigate = jest.fn();
const mockNavigation = {
  navigate: mockNavigate,
  goBack: jest.fn(),
  canGoBack: jest.fn(),
  dispatch: jest.fn(),
  setParams: jest.fn(),
  setOptions: jest.fn(),
  isFocused: jest.fn(),
  addListener: jest.fn(),
  removeListener: jest.fn(),
};

const mockRoute = {
  key: 'Welcome',
  name: 'Welcome' as const,
  params: undefined,
};

describe('WelcomeScreen', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders correctly', () => {
    const { getByText } = render(
      <WelcomeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    expect(getByText('University Eats')).toBeTruthy();
    expect(getByText('Campus food delivery made easy')).toBeTruthy();
    expect(getByText('Login')).toBeTruthy();
    expect(getByText('Register')).toBeTruthy();
  });

  it('navigates to Login screen when Login button is pressed', () => {
    const { getByText } = render(
      <WelcomeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.press(getByText('Login'));
    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });

  it('navigates to Register screen when Register button is pressed', () => {
    const { getByText } = render(
      <WelcomeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.press(getByText('Register'));
    expect(mockNavigate).toHaveBeenCalledWith('Register');
  });

  it('has correct button variants', () => {
    const { getByText } = render(
      <WelcomeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    const loginButton = getByText('Login').parent;
    const registerButton = getByText('Register').parent;
    
    // Login button should have primary styling
    expect(loginButton).toHaveStyle({ backgroundColor: '#007AFF' });
    
    // Register button should have outline styling
    expect(registerButton).toHaveStyle({ 
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: '#007AFF'
    });
  });
});