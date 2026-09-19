/**
 * Centralized Form Validation Utilities for APSACS Community Portal
 * Provides robust, accessible, and consistent validation rules across all forms.
 */

// Email regex matching standard RFC 5322 simplified pattern
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

// Flexible Pakistani & international phone regex (handles 03001234567, +92 53 9240263, 053-9240263, etc.)
const PHONE_REGEX = /^(\+92|0092|0)?\s*[0-9]{2,4}[-\s.]?[0-9]{6,8}$/;

// Standard URL regex
const URL_REGEX = /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&//=]*)$/;

/**
 * Validate required field with whitespace trimming
 */
export function validateRequired(value: any, fieldLabel = 'This field'): string | null {
  if (value === null || value === undefined) {
    return `${fieldLabel} is required.`;
  }
  if (typeof value === 'string' && value.trim().length === 0) {
    return `${fieldLabel} is required.`;
  }
  if (Array.isArray(value) && value.length === 0) {
    return `Please select at least one ${fieldLabel.toLowerCase()}.`;
  }
  return null;
}

/**
 * Validate email address format
 */
export function validateEmail(email: string, required = true): string | null {
  const trimmed = (email || '').trim();
  if (!trimmed) {
    return required ? 'Email address is required.' : null;
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g. name@example.com).';
  }
  return null;
}

/**
 * Validate phone number format
 */
export function validatePhone(phone: string, required = false): string | null {
  const trimmed = (phone || '').trim();
  if (!trimmed) {
    return required ? 'Phone number is required.' : null;
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 9 || digitsOnly.length > 15 || !PHONE_REGEX.test(trimmed)) {
    return 'Please enter a valid phone number (e.g. 0539240263 or 03001234567).';
  }
  return null;
}

/**
 * Validate password against standard policy:
 * - Minimum 8 characters
 * - At least 1 uppercase letter
 * - At least 1 lowercase letter
 * - At least 1 number
 */
export function validatePassword(password: string): {
  isValid: boolean;
  error: string | null;
  missingRequirements: string[];
} {
  const missing: string[] = [];
  if (!password || password.length < 8) {
    missing.push('at least 8 characters');
  }
  if (!/[A-Z]/.test(password || '')) {
    missing.push('an uppercase letter');
  }
  if (!/[a-z]/.test(password || '')) {
    missing.push('a lowercase letter');
  }
  if (!/[0-9]/.test(password || '')) {
    missing.push('a number');
  }

  if (missing.length > 0) {
    return {
      isValid: false,
      error: `Password must include ${missing.join(', ')}.`,
      missingRequirements: missing,
    };
  }

  return { isValid: true, error: null, missingRequirements: [] };
}

/**
 * Validate password confirmation matching
 */
export function validateConfirmPassword(password: string, confirmPassword: string): string | null {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return null;
}

/**
 * Validate numeric input
 */
export function validateNumber(
  value: any,
  fieldLabel = 'Value',
  min = 0,
  max?: number
): string | null {
  if (value === null || value === undefined || String(value).trim() === '') {
    return `${fieldLabel} is required.`;
  }
  const num = Number(value);
  if (isNaN(num)) {
    return `${fieldLabel} must be a valid number.`;
  }
  if (num < min) {
    return `${fieldLabel} cannot be less than ${min}.`;
  }
  if (max !== undefined && num > max) {
    return `${fieldLabel} cannot exceed ${max}.`;
  }
  return null;
}

/**
 * Validate URL structure
 */
export function validateUrl(url: string, fieldLabel = 'URL', required = false): string | null {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    return required ? `${fieldLabel} is required.` : null;
  }
  if (!URL_REGEX.test(trimmed)) {
    return `Please enter a valid URL (e.g. https://example.com).`;
  }
  return null;
}

/**
 * Validate select/dropdown value (must not be placeholder)
 */
export function validateSelect(value: string | undefined | null, fieldLabel = 'Option'): string | null {
  if (!value || !value.trim() || ['select', 'choose', 'all', ''].includes(value.trim().toLowerCase())) {
    return `Please select a ${fieldLabel.toLowerCase()}.`;
  }
  return null;
}

/**
 * Validate min length for text fields
 */
export function validateMinLength(value: string, minLength: number, fieldLabel = 'This field'): string | null {
  const trimmed = (value || '').trim();
  if (!trimmed) {
    return `${fieldLabel} is required.`;
  }
  if (trimmed.length < minLength) {
    return `${fieldLabel} must be at least ${minLength} characters long.`;
  }
  return null;
}
