import {
  validateEmail,
  validatePassword,
  validatePhoneNumber,
  validateFullName,
  validateUserRole,
  validateAddress,
  validateSpecialInstructions,
  validateTipAmount,
  validateQuantity,
  validateRegistrationForm,
} from '../validation';
import { UserRole } from '@/types';

describe('Validation Utilities', () => {
  describe('validateEmail', () => {
    it('validates correct email formats', () => {
      expect(validateEmail('test@example.com')).toEqual({ isValid: true });
      expect(validateEmail('user.name@domain.co.uk')).toEqual({ isValid: true });
      expect(validateEmail('test+tag@example.org')).toEqual({ isValid: true });
    });

    it('rejects invalid email formats', () => {
      expect(validateEmail('invalid-email')).toEqual({
        isValid: false,
        error: 'Please enter a valid email address',
      });
      expect(validateEmail('test@')).toEqual({
        isValid: false,
        error: 'Please enter a valid email address',
      });
      expect(validateEmail('@example.com')).toEqual({
        isValid: false,
        error: 'Please enter a valid email address',
      });
    });

    it('rejects empty email', () => {
      expect(validateEmail('')).toEqual({
        isValid: false,
        error: 'Email is required',
      });
    });
  });

  describe('validatePassword', () => {
    it('validates strong passwords', () => {
      expect(validatePassword('password123')).toEqual({ isValid: true });
      expect(validatePassword('MyPass1')).toEqual({ isValid: true });
      expect(validatePassword('secure123password')).toEqual({ isValid: true });
    });

    it('rejects weak passwords', () => {
      expect(validatePassword('123')).toEqual({
        isValid: false,
        error: 'Password must be at least 6 characters long',
      });
      expect(validatePassword('password')).toEqual({
        isValid: false,
        error: 'Password must contain at least one letter and one number',
      });
      expect(validatePassword('123456')).toEqual({
        isValid: false,
        error: 'Password must contain at least one letter and one number',
      });
    });

    it('rejects empty password', () => {
      expect(validatePassword('')).toEqual({
        isValid: false,
        error: 'Password is required',
      });
    });

    it('rejects overly long passwords', () => {
      const longPassword = 'a'.repeat(129) + '1';
      expect(validatePassword(longPassword)).toEqual({
        isValid: false,
        error: 'Password must be less than 128 characters',
      });
    });
  });

  describe('validatePhoneNumber', () => {
    it('validates correct phone formats', () => {
      expect(validatePhoneNumber('1234567890')).toEqual({ isValid: true });
      expect(validatePhoneNumber('(123) 456-7890')).toEqual({ isValid: true });
      expect(validatePhoneNumber('123-456-7890')).toEqual({ isValid: true });
      expect(validatePhoneNumber('123.456.7890')).toEqual({ isValid: true });
    });

    it('rejects invalid phone numbers', () => {
      expect(validatePhoneNumber('123')).toEqual({
        isValid: false,
        error: 'Phone number must be 10 digits',
      });
      expect(validatePhoneNumber('12345678901')).toEqual({
        isValid: false,
        error: 'Phone number must be 10 digits',
      });
    });

    it('rejects empty phone number', () => {
      expect(validatePhoneNumber('')).toEqual({
        isValid: false,
        error: 'Phone number is required',
      });
    });
  });

  describe('validateFullName', () => {
    it('validates correct names', () => {
      expect(validateFullName('John Doe')).toEqual({ isValid: true });
      expect(validateFullName('Mary Jane Smith')).toEqual({ isValid: true });
      expect(validateFullName('Jean-Pierre Dupont')).toEqual({ isValid: true });
    });

    it('rejects invalid names', () => {
      expect(validateFullName('John')).toEqual({
        isValid: false,
        error: 'Please enter your first and last name',
      });
      expect(validateFullName('A')).toEqual({
        isValid: false,
        error: 'Full name must be at least 2 characters',
      });
    });

    it('rejects empty name', () => {
      expect(validateFullName('')).toEqual({
        isValid: false,
        error: 'Full name is required',
      });
    });

    it('rejects overly long names', () => {
      const longName = 'A'.repeat(101);
      expect(validateFullName(longName)).toEqual({
        isValid: false,
        error: 'Full name must be less than 100 characters',
      });
    });
  });

  describe('validateUserRole', () => {
    it('validates correct roles', () => {
      expect(validateUserRole(UserRole.STUDENT)).toEqual({ isValid: true });
      expect(validateUserRole(UserRole.DELIVERY_PARTNER)).toEqual({ isValid: true });
      expect(validateUserRole(UserRole.ADMIN)).toEqual({ isValid: true });
    });

    it('rejects invalid roles', () => {
      expect(validateUserRole('invalid_role')).toEqual({
        isValid: false,
        error: 'Invalid user role selected',
      });
    });

    it('rejects empty role', () => {
      expect(validateUserRole('')).toEqual({
        isValid: false,
        error: 'User role is required',
      });
    });
  });

  describe('validateRegistrationForm', () => {
    const validData = {
      email: 'test@example.com',
      password: 'password123',
      confirmPassword: 'password123',
      fullName: 'John Doe',
      role: UserRole.STUDENT,
      phoneNumber: '1234567890',
    };

    it('validates complete valid form', () => {
      expect(validateRegistrationForm(validData)).toEqual({ isValid: true });
    });

    it('validates form without optional phone number', () => {
      const dataWithoutPhone = { ...validData };
      delete dataWithoutPhone.phoneNumber;
      expect(validateRegistrationForm(dataWithoutPhone)).toEqual({ isValid: true });
    });

    it('rejects form with invalid email', () => {
      const invalidData = { ...validData, email: 'invalid-email' };
      expect(validateRegistrationForm(invalidData)).toEqual({
        isValid: false,
        error: 'Please enter a valid email address',
      });
    });

    it('rejects form with password mismatch', () => {
      const invalidData = { ...validData, confirmPassword: 'different' };
      expect(validateRegistrationForm(invalidData)).toEqual({
        isValid: false,
        error: 'Passwords do not match',
      });
    });

    it('rejects form with invalid phone number', () => {
      const invalidData = { ...validData, phoneNumber: '123' };
      expect(validateRegistrationForm(invalidData)).toEqual({
        isValid: false,
        error: 'Phone number must be 10 digits',
      });
    });
  });
});