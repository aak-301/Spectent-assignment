/**
 * Base custom error class for operational errors.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Flag to identify operational errors from program bugs

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 400 Bad Request Error
 */
class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(message, 400);
  }
}

/**
 * 404 Not Found Error
 */
class NotFoundError extends AppError {
  constructor(message = 'Resource Not Found') {
    super(message, 404);
  }
}

/**
 * 422 / 400 Input Validation Error
 */
class ValidationError extends AppError {
  constructor(message = 'Validation failed', validationErrors = []) {
    super(message, 400); // 400 matches requirements
    this.errors = validationErrors;
  }
}

module.exports = {
  AppError,
  BadRequestError,
  NotFoundError,
  ValidationError
};
