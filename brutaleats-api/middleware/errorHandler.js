// TODO: write one error handler for the whole API.
// See Part 3 (Response format).
export const errorHandler = (err, req, res, next) => {
  // Malformed JSON in request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  // Invalid MongoDB ObjectId (e.g., /api/restaurants/not-an-id)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path}: ${err.value}` });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }

  // Custom errors with explicit statusCode (e.g., 400 or 404)
  if (err.statusCode) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
};
