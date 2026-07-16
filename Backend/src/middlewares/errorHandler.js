const logger = require('../config/logger');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
  logger.error(`${err.message}`, { stack: err.stack, path: req.path });

  if (err instanceof AppError) {
    return ApiResponse.error(res, err.message, err.errors, err.statusCode);
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return ApiResponse.error(res, 'Validation failed', errors, 400);
  }

  if (err.code === 11000) {
    return ApiResponse.error(res, 'Duplicate field value', [], 409);
  }

  if (err.name === 'CastError') {
    return ApiResponse.error(res, 'Invalid ID format', [], 400);
  }

  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
  return ApiResponse.error(res, message, [], statusCode);
};

module.exports = errorHandler;
