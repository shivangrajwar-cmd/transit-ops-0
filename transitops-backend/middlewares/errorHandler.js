// ══════════════════════════════════════════════════════════════
// TransitOps – Global Error Handler Middleware
// Catches all errors and returns structured JSON response.
// ══════════════════════════════════════════════════════════════

const config = require('../config/config');
const logger = require('../utils/logger');
const ApiError = require('../utils/ApiError');

/**
 * Handle Mongoose validation errors.
 */
const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
  }));
  return ApiError.validationError(errors);
};

/**
 * Handle Mongoose duplicate key errors.
 */
const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  const value = err.keyValue[field];
  return ApiError.conflict(`Duplicate value "${value}" for field "${field}"`);
};

/**
 * Handle Mongoose cast errors (invalid ObjectId).
 */
const handleCastError = (err) => {
  return ApiError.badRequest(`Invalid ${err.path}: ${err.value}`);
};

/**
 * Handle JWT errors.
 */
const handleJWTError = () => ApiError.unauthorized('Invalid token');
const handleJWTExpiredError = () => ApiError.unauthorized('Token expired');

/**
 * Global error handler.
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;
  error.stack = err.stack;

  // Log the error
  logger.error(`${err.name}: ${err.message}`, {
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
  });

  // Mongoose errors → ApiError
  if (err.name === 'ValidationError') error = handleValidationError(err);
  if (err.code === 11000) error = handleDuplicateKeyError(err);
  if (err.name === 'CastError') error = handleCastError(err);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: error.errors || [],
    ...(config.env === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
