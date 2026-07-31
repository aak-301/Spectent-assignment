const { AppError } = require('../utils/errors');

/**
 * Express centralized error handling middleware.
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log non-operational errors for debugging
  if (!err.isOperational) {
    console.error('[Error Bug Detector]:', err);
  }

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const fieldErrors = err.errors.map(el => ({
      field: el.path,
      message: el.message
    }));
    return res.status(400).json({
      error: 'Validation failed',
      details: fieldErrors
    });
  }

  // Handle Sequelize database key constraints
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      error: 'Database constraint violation. Referenced record does not exist.'
    });
  }

  // Operational error, trusted: send message to client
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
      details: err.errors || undefined
    });
  }

  // Programming or unknown error: don't leak details in production
  const response = {
    error: 'Something went wrong on the server'
  };

  if (process.env.NODE_ENV === 'development') {
    response.debugMessage = err.message;
    response.stack = err.stack;
  }

  res.status(500).json(response);
};

module.exports = errorHandler;
