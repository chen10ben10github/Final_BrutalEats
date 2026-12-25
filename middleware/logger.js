// Logs each request when the answer is sent: GET /api/restaurants 200 - 12ms
export const logger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - start}ms`);
  });

  next();
};
