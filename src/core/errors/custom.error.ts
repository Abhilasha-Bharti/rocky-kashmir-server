import { HTTP_STATUS, ERROR_CODES, ErrorCodeType, HttpStatusType } from '../../shared/constants';

export class AppError extends Error {
  public statusCode: HttpStatusType;
  public code: ErrorCodeType | string;
  public errors?: unknown;

  constructor(message: string, statusCode: HttpStatusType, code: ErrorCodeType | string, errors?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', errors?: unknown) {
    super(message, HTTP_STATUS.UNPROCESSABLE_ENTITY, ERROR_CODES.VALIDATION_ERROR, errors);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(message, HTTP_STATUS.BAD_REQUEST, 'BAD_REQUEST');
  }
}


export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.AUTHENTICATION_ERROR);
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Not authorized to access this resource') {
    super(message, HTTP_STATUS.FORBIDDEN, ERROR_CODES.AUTHORIZATION_ERROR);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, HTTP_STATUS.NOT_FOUND, ERROR_CODES.NOT_FOUND);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, HTTP_STATUS.CONFLICT, ERROR_CODES.CONFLICT);
  }
}

export class DatabaseError extends AppError {
  constructor(message = 'Database operation failed') {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR, ERROR_CODES.DATABASE_ERROR);
  }
}

export class FileUploadError extends AppError {
  constructor(message = 'File upload failed') {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR, ERROR_CODES.FILE_UPLOAD_ERROR);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'Internal server error') {
    super(message, HTTP_STATUS.INTERNAL_SERVER_ERROR, 'INTERNAL_SERVER_ERROR');
  }
}

export class PaymentError extends AppError {
  constructor(message = 'Payment processing failed', errors?: unknown) {
    super(message, HTTP_STATUS.PAYMENT_REQUIRED, ERROR_CODES.PAYMENT_ERROR, errors);
  }
}
