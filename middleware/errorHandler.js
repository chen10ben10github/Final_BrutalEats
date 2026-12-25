import { AppError } from '../utils/AppError.js';

// One error handler for the whole API. It must be the last middleware in server.js.
// Every error answer has the shape { success: false, error: "message" }.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = 500;
  let message = 'Server error';

  if (err.type === 'entity.parse.failed') {
    // Broken JSON in the request body (err.status is 400)
    status = 400;
    message = 'Invalid JSON in the request body';
  } else if (err instanceof AppError) {
    // From a controller (400, 404 ...)
    status = err.statusCode;
    message = err.message;
  } else if (err.name === 'CastError') {
    // For example /api/restaurants/abc
    status = 400;
    message = err.kind === 'ObjectId' ? 'Invalid id' : `Invalid ${err.path}`;
  } else if (err.name === 'ValidationError') {
    // Schema validation, for example "Restaurant validation failed: name: Name is required"
    status = 400;
    message = err.message;
  } else if (err.code === 11000) {
    // A unique value that is already used
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'Value';
    status = 400;
    message = `${field.charAt(0).toUpperCase()}${field.slice(1)} already exists`;
  } else if (err.status >= 400 && err.status < 500) {
    // Other client errors from Express, for example a body that is too big
    status = err.status;
    message = err.expose ? err.message : 'Bad request';
  }

  if (status === 500) console.error(err);

  res.status(status).json({ success: false, error: message });
};

// For any route that does not exist
export const notFound = (req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
};
