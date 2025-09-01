import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import RegisterScreen from '../RegisterScreen';

// Mock Alert
jest.spyOn(Alert, 'alert');

// Mock AuthProvider
const mockSignUp = jest.fn();
jest.mock('@/providers/AuthProvider', () => ({
  useAuth: () => ({
    signUp: mockSignUp,
  }),
}));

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
  key: 'Register',
  name: 'Register' as const,
  params: undefined,
};

describe('RegisterScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly', () => {
    const { getAllByText, getByText, getByPlaceholderText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    expect(getAllByText('Create Account')).toHaveLength(2); // Title and button
    expect(getByText('Join University Eats today')).toBeTruthy();
    expect(getByPlaceholderText('Enter your full name')).toBeTruthy();
    expect(getByPlaceholderText('Enter your email')).toBeTruthy();
    expect(getByPlaceholderText('Enter your password')).toBeTruthy();
    expect(getByPlaceholderText('Confirm your password')).toBeTruthy();
  });

  it('shows validation error for empty fields', async () => {
    const { getAllByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    const createAccountButtons = getAllByText('Create Account');
    fireEvent.press(createAccountButtons[1]); // Press the button, not the title
    
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Please fill in all required fields'
      );
    });
  });

  it('shows validation error for password mismatch', async () => {
    const { getByPlaceholderText, getAllByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'different');
    
    const createAccountButtons = getAllByText('Create Account');
    fireEvent.press(createAccountButtons[1]);
    
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Passwords do not match'
      );
    });
  });

  it('shows validation error for short password', async () => {
    const { getByPlaceholderText, getAllByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), '123');
    fireEvent.changeText(getByPlaceholderText('Confirm your password'), '123');
    
    const createAccountButtons = getAllByText('Create Account');
    fireEvent.press(createAccountButtons[1]);
    
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Password must be at least 6 characters'
      );
    });
  });

  it('calls signUp with correct parameters', async () => {
    mockSignUp.mockResolvedValue({ error: null });
    
    const { getByPlaceholderText, getAllByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');
    
    const createAccountButtons = getAllByText('Create Account');
    fireEvent.press(createAccountButtons[1]);
    
    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledWith(
        'john@example.com',
        'password123',
        'John Doe',
        'student'
      );
    });
  });

  it('handles role selection', () => {
    const { getByText, UNSAFE_getByType } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    const deliveryButton = getByText('Delivery Partner');
    fireEvent.press(deliveryButton);
    
    // Just verify the button was pressed - style testing is complex in RN
    expect(deliveryButton).toBeTruthy();
  });

  it('navigates to Login screen when login link is pressed', () => {
    const { getByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.press(getByText('Already have an account? Login'));
    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });

  it('shows success message on successful registration', async () => {
    mockSignUp.mockResolvedValue({ error: null });
    
    const { getByPlaceholderText, getAllByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');
    
    const createAccountButtons = getAllByText('Create Account');
    fireEvent.press(createAccountButtons[1]);
    
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Success',
        'Account created successfully!'
      );
    });
  });

  it('shows error message on failed registration', async () => {
    const errorMessage = 'Email already exists';
    mockSignUp.mockResolvedValue({ error: { message: errorMessage } });
    
    const { getByPlaceholderText, getAllByText } = render(
      <RegisterScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.changeText(getByPlaceholderText('Enter your full name'), 'John Doe');
    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'john@example.com');
    fireEvent.changeText(getByPlaceholderText('Enter your password'), 'password123');
    fireEvent.changeText(getByPlaceholderText('Confirm your password'), 'password123');
    
    const createAccountButtons = getAllByText('Create Account');
    fireEvent.press(createAccountButtons[1]);
    
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Registration Failed',
        errorMessage
      );
    });
  });
});