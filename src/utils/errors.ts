export class AppError extends Error {
  public statusCode: number;
  public code?: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    // Maintain proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }

    this.name = this.constructor.name;
  }
}

// Specific error types
export class ValidationError extends AppError {
  constructor(message: string, field?: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.code = field ? `VALIDATION_ERROR_${field.toUpperCase()}` : 'VALIDATION_ERROR';
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = 'Authentication required') {
    super(message, 401, 'AUTHENTICATION_ERROR');
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = 'Access denied') {
    super(message, 403, 'AUTHORIZATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = 'Rate limit exceeded') {
    super(message, 429, 'RATE_LIMIT_ERROR');
  }
}

export class ExternalServiceError extends AppError {
  public service: string;

  constructor(service: string, message: string = 'External service error', statusCode: number = 503) {
    super(message, statusCode, 'EXTERNAL_SERVICE_ERROR');
    this.service = service;
  }
}

export class DatabaseError extends AppError {
  constructor(message: string = 'Database operation failed') {
    super(message, 500, 'DATABASE_ERROR');
  }
}

// Error factory functions
export const createValidationError = (field: string, value: any, constraint: string): ValidationError => {
  return new ValidationError(`Invalid ${field}: ${constraint}`, field);
};

export const createNotFoundError = (resource: string, identifier?: string): NotFoundError => {
  const message = identifier 
    ? `${resource} with identifier '${identifier}' not found`
    : `${resource} not found`;
  return new NotFoundError(message);
};

export const createRateLimitError = (limit: number, window: string): RateLimitError => {
  return new RateLimitError(`Rate limit exceeded: maximum ${limit} requests per ${window}`);
};

// Error handler utility for async functions
export const catchAsync = (fn: Function) => {
  return (req: any, res: any, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Check if error should be reported to monitoring service
export const shouldReport = (error: Error): boolean => {
  if (error instanceof AppError) {
    // Don't report client errors (4xx), only server errors (5xx)
    return error.statusCode >= 500;
  }
  
  // Report all non-AppError errors
  return true;
};

// Get user-friendly error message
export const getUserMessage = (error: Error): string => {
  if (error instanceof AppError) {
    // For AppErrors, the message is already user-friendly
    return error.message;
  }
  
  // For unexpected errors, return a generic message
  return 'An unexpected error occurred. Please try again later.';
};