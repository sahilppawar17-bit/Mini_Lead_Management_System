/**
 * Centralized global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
  console.error('API Error: ', err);

  const statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle specific DB errors (e.g. unique constraint violation)
  if (err.code === '23505') {
    return res.status(400).json({
      success: false,
      message: 'Resource already exists (duplicate entry)'
    });
  }

  res.status(statusCode).json({
    success: false,
    message: message
  });
};

module.exports = errorHandler;
