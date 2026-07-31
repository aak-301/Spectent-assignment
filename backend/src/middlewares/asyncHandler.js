/**
 * A wrapper function to catch errors in asynchronous express routes
 * and forward them to the next middleware (error handler).
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
