export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PRINCIPAL: 'PRINCIPAL',
  HEAD_OF_DEPARTMENT: 'HEAD_OF_DEPARTMENT',
  TEACHER: 'TEACHER',
  STUDENT: 'STUDENT',
  ALUMNI: 'ALUMNI',
} as const;

export const USER_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const;

export const NOTIFICATION_TYPES = {
  MESSAGE: 'MESSAGE',
  APPROVAL: 'APPROVAL',
  CONTENT: 'CONTENT',
  POLL: 'POLL',
  POST: 'POST',
} as const;

export const NEWS_CATEGORIES = {
  ACADEMIC: 'academic',
  SPORTS: 'sports',
  CULTURAL: 'cultural',
  ACHIEVEMENT: 'achievement',
  GENERAL: 'general',
} as const;

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export const ERROR_MESSAGES = {
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid email or password',
  EMAIL_EXISTS: 'Email already registered',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'You do not have permission to perform this action',
  TOKEN_EXPIRED: 'Token expired',
  INVALID_TOKEN: 'Invalid token',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
  NOT_FOUND: 'Resource not found',
  DUPLICATE_ENTRY: 'Duplicate entry',
  PENDING_APPROVAL: 'Your account is pending approval',
  ACCOUNT_REJECTED: 'Your account has been rejected',
  ACCOUNT_APPROVED: 'Account approved successfully',
  ACCOUNT_REJECTED_WITH_REASON: 'Account rejected: {reason}',
} as const;