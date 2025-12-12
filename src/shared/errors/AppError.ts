export enum ErrorCode {
  // General errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  INTERNAL_ERROR = 'INTERNAL_ERROR',

  // Chat/Quota errors
  FREE_QUOTA_EXCEEDED = 'FREE_QUOTA_EXCEEDED',
  BUNDLE_QUOTA_EXCEEDED = 'BUNDLE_QUOTA_EXCEEDED',
  NO_ACTIVE_SUBSCRIPTION = 'NO_ACTIVE_SUBSCRIPTION',

  // Subscription errors
  SUBSCRIPTION_NOT_FOUND = 'SUBSCRIPTION_NOT_FOUND',
  SUBSCRIPTION_ALREADY_CANCELLED = 'SUBSCRIPTION_ALREADY_CANCELLED',
  INVALID_SUBSCRIPTION_TIER = 'INVALID_SUBSCRIPTION_TIER',
  PAYMENT_FAILED = 'PAYMENT_FAILED',

  // User errors
  USER_NOT_FOUND = 'USER_NOT_FOUND',
}

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: Record<string, unknown>;

  constructor(
    message: string,
    code: ErrorCode,
    statusCode: number = 400,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }

  toJSON(): Record<string, unknown> {
    return {
      error: {
        code: this.code,
        message: this.message,
        ...(this.details && { details: this.details }),
      },
    };
  }
}

export class QuotaExceededError extends AppError {
  constructor(
    message: string,
    code: ErrorCode.FREE_QUOTA_EXCEEDED | ErrorCode.BUNDLE_QUOTA_EXCEEDED,
    details?: Record<string, unknown>
  ) {
    super(message, code, 429, details);
    this.name = 'QuotaExceededError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, code: ErrorCode = ErrorCode.NOT_FOUND) {
    super(message, code, 404);
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.VALIDATION_ERROR, 400, details);
    this.name = 'ValidationError';
  }
}

export class PaymentError extends AppError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.PAYMENT_FAILED, 402, details);
    this.name = 'PaymentError';
  }
}
