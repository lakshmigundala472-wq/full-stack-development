/**
 * API response wrapper for consistent response format
 */

const successResponse = (data, message = null, statusCode = 200) => {
  return {
    success: true,
    statusCode,
    message,
    data
  };
};

const errorResponse = (error, statusCode = 500) => {
  return {
    success: false,
    statusCode,
    error: error.message || error,
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  };
};

const handleResponse = (res, data, message, statusCode = 200) => {
  res.status(statusCode).json(successResponse(data, message, statusCode));
};

const handleError = (res, error, statusCode = 500) => {
  const status = error.statusCode || statusCode;
  res.status(status).json(errorResponse(error, status));
};

module.exports = {
  successResponse,
  errorResponse,
  handleResponse,
  handleError
};
