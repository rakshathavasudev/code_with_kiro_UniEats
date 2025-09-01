import { UserRole } from '@/types';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate email format
 */
export function validateEmail(email: string): ValidationResult {
  if (!email) {
    return { isValid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address' };
  }

  return { isValid: true };
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }

  if (password.length < 6) {
    return { isValid: false, error: 'Password must be at least 6 characters long' };
  }

  if (password.length > 128) {
    return { isValid: false, error: 'Password must be less than 128 characters' };
  }

  // Check for at least one letter and one number for stronger passwords
  const hasLetter = /[a-zA-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  
  if (!hasLetter || !hasNumber) {
    return { 
      isValid: false, 
      error: 'Password must contain at least one letter and one number' 
    };
  }

  return { isValid: true };
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(phone: string): ValidationResult {
  if (!phone) {
    return { isValid: false, error: 'Phone number is required' };
  }

  // Remove all non-digit characters
  const digitsOnly = phone.replace(/\D/g, '');

  if (digitsOnly.length !== 10) {
    return { isValid: false, error: 'Phone number must be 10 digits' };
  }

  return { isValid: true };
}

/**
 * Validate full name
 */
export function validateFullName(name: string): ValidationResult {
  if (!name) {
    return { isValid: false, error: 'Full name is required' };
  }

  if (name.trim().length < 2) {
    return { isValid: false, error: 'Full name must be at least 2 characters' };
  }

  if (name.trim().length > 100) {
    return { isValid: false, error: 'Full name must be less than 100 characters' };
  }

  // Check for at least one space (first and last name)
  if (!name.trim().includes(' ')) {
    return { isValid: false, error: 'Please enter your first and last name' };
  }

  return { isValid: true };
}

/**
 * Validate user role
 */
export function validateUserRole(role: string): ValidationResult {
  if (!role) {
    return { isValid: false, error: 'User role is required' };
  }

  const validRoles = Object.values(UserRole);
  if (!validRoles.includes(role as UserRole)) {
    return { isValid: false, error: 'Invalid user role selected' };
  }

  return { isValid: true };
}

/**
 * Validate delivery address
 */
export function validateAddress(address: string): ValidationResult {
  if (!address) {
    return { isValid: false, error: 'Delivery address is required' };
  }

  if (address.trim().length < 10) {
    return { isValid: false, error: 'Please enter a complete address' };
  }

  if (address.trim().length > 200) {
    return { isValid: false, error: 'Address must be less than 200 characters' };
  }

  return { isValid: true };
}

/**
 * Validate special instructions
 */
export function validateSpecialInstructions(instructions: string): ValidationResult {
  if (instructions && instructions.length > 500) {
    return { isValid: false, error: 'Special instructions must be less than 500 characters' };
  }

  return { isValid: true };
}

/**
 * Validate tip amount
 */
export function validateTipAmount(tipCents: number, subtotalCents: number): ValidationResult {
  if (tipCents < 0) {
    return { isValid: false, error: 'Tip amount cannot be negative' };
  }

  // Maximum tip of 50% of subtotal
  const maxTip = subtotalCents * 0.5;
  if (tipCents > maxTip) {
    return { isValid: false, error: 'Tip amount seems unusually high' };
  }

  return { isValid: true };
}

/**
 * Validate quantity
 */
export function validateQuantity(quantity: number): ValidationResult {
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { isValid: false, error: 'Quantity must be at least 1' };
  }

  if (quantity > 20) {
    return { isValid: false, error: 'Maximum quantity per item is 20' };
  }

  return { isValid: true };
}

/**
 * Validate registration form data
 */
export interface RegistrationData {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  role: string;
  phoneNumber?: string;
}

export function validateRegistrationForm(data: RegistrationData): ValidationResult {
  const emailValidation = validateEmail(data.email);
  if (!emailValidation.isValid) {
    return emailValidation;
  }

  const passwordValidation = validatePassword(data.password);
  if (!passwordValidation.isValid) {
    return passwordValidation;
  }

  if (data.password !== data.confirmPassword) {
    return { isValid: false, error: 'Passwords do not match' };
  }

  const nameValidation = validateFullName(data.fullName);
  if (!nameValidation.isValid) {
    return nameValidation;
  }

  const roleValidation = validateUserRole(data.role);
  if (!roleValidation.isValid) {
    return roleValidation;
  }

  if (data.phoneNumber) {
    const phoneValidation = validatePhoneNumber(data.phoneNumber);
    if (!phoneValidation.isValid) {
      return phoneValidation;
    }
  }

  return { isValid: true };
}