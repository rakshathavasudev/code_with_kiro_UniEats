// Validation-specific types and schemas

// =============================================================================
// VALIDATION RULE TYPES
// =============================================================================

export interface ValidationRule<T = any> {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: T) => string | undefined;
  message?: string;
}

export interface ValidationSchema {
  [fieldName: string]: ValidationRule;
}

export interface FieldValidationResult {
  isValid: boolean;
  error?: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  touchedFields: Record<string, boolean>;
}

// =============================================================================
// FORM FIELD TYPES
// =============================================================================

export interface FormFieldState<T = string> {
  value: T;
  error?: string;
  touched: boolean;
  dirty: boolean;
  valid: boolean;
}

export interface FormState<T extends Record<string, any>> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;
  dirty: boolean;
  valid: boolean;
  submitting: boolean;
}

// =============================================================================
// SPECIFIC FORM VALIDATION SCHEMAS
// =============================================================================

export const EMAIL_VALIDATION: ValidationRule = {
  required: true,
  pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  message: 'Please enter a valid email address',
};

export const PASSWORD_VALIDATION: ValidationRule = {
  required: true,
  minLength: 8,
  pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
  message: 'Password must be at least 8 characters with uppercase, lowercase, and number',
};

export const PHONE_VALIDATION: ValidationRule = {
  pattern: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/,
  message: 'Please enter a valid phone number',
};

export const REQUIRED_TEXT_VALIDATION: ValidationRule = {
  required: true,
  minLength: 1,
  message: 'This field is required',
};

export const ADDRESS_VALIDATION: ValidationRule = {
  required: true,
  minLength: 10,
  maxLength: 200,
  message: 'Please enter a valid address (10-200 characters)',
};

// =============================================================================
// FORM VALIDATION SCHEMAS
// =============================================================================

export const LOGIN_VALIDATION_SCHEMA: ValidationSchema = {
  email: EMAIL_VALIDATION,
  password: {
    required: true,
    message: 'Password is required',
  },
};

export const REGISTER_VALIDATION_SCHEMA: ValidationSchema = {
  email: EMAIL_VALIDATION,
  password: PASSWORD_VALIDATION,
  confirmPassword: {
    required: true,
    custom: (value: string, formValues?: any) => {
      if (value !== formValues?.password) {
        return 'Passwords do not match';
      }
      return undefined;
    },
  },
  fullName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    message: 'Full name must be between 2-50 characters',
  },
  phoneNumber: PHONE_VALIDATION,
};

export const ORDER_VALIDATION_SCHEMA: ValidationSchema = {
  deliveryAddress: ADDRESS_VALIDATION,
  deliveryInstructions: {
    maxLength: 500,
    message: 'Instructions must be less than 500 characters',
  },
};

export const PROFILE_VALIDATION_SCHEMA: ValidationSchema = {
  fullName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    message: 'Full name must be between 2-50 characters',
  },
  phoneNumber: PHONE_VALIDATION,
  defaultAddress: ADDRESS_VALIDATION,
};

// =============================================================================
// VALIDATION HELPER TYPES
// =============================================================================

export type ValidatorFunction<T = any> = (value: T, formValues?: Record<string, any>) => string | undefined;

export interface AsyncValidationRule<T = any> {
  validator: (value: T) => Promise<string | undefined>;
  debounceMs?: number;
}

export interface ConditionalValidationRule<T = any> extends ValidationRule<T> {
  condition: (formValues: Record<string, any>) => boolean;
}

// =============================================================================
// VALIDATION CONTEXT TYPES
// =============================================================================

export interface ValidationContextType {
  validateField: <T>(fieldName: string, value: T, schema: ValidationSchema) => FieldValidationResult;
  validateForm: <T extends Record<string, any>>(values: T, schema: ValidationSchema) => FormValidationResult;
  getFieldError: (fieldName: string) => string | undefined;
  isFieldValid: (fieldName: string) => boolean;
  isFormValid: () => boolean;
}