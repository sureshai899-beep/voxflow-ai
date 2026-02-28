
export enum ErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  VALIDATION_FAILED = 'VALIDATION_FAILED',
  AI_SAFETY_BLOCK = 'AI_SAFETY_BLOCK',
  AI_QUOTA_EXCEEDED = 'AI_QUOTA_EXCEEDED',
  NETWORK_DISRUPTION = 'NETWORK_DISRUPTION',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  DATABASE_ERROR = 'DATABASE_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR'
}

export class AppError extends Error {
  constructor(
    public message: string,
    public code: ErrorCode = ErrorCode.INTERNAL_ERROR,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class AIError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.AI_SAFETY_BLOCK, details?: any) {
    super(message, code, details);
    this.name = 'AIError';
  }
}

export class AuthError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.UNAUTHORIZED) {
    super(message, code);
    this.name = 'AuthError';
  }
}

export class DatabaseError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.DATABASE_ERROR, details?: any) {
    super(message, code, details);
    this.name = 'DatabaseError';
  }
}

/**
 * Standardizes any error into a user-friendly message and code
 */
export const parseError = (err: any): { message: string; code: ErrorCode } => {
  if (err instanceof AppError) return { message: err.message, code: err.code };
  
  const msg = err?.message || 'An unexpected neural disruption occurred.';
  
  // Handle Supabase/Postgres specific error codes
  if (err?.code === '42501') return { message: 'Permission denied by security policy.', code: ErrorCode.FORBIDDEN };
  if (err?.code === '23505') return { message: 'A record with this identifier already exists.', code: ErrorCode.VALIDATION_FAILED };
  if (err?.status === 429) return { message: 'Rate limit exceeded. Cooling down...', code: ErrorCode.AI_QUOTA_EXCEEDED };
  
  return { message: msg, code: ErrorCode.INTERNAL_ERROR };
};
