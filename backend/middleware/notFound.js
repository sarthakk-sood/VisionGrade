
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.path}`);
  res.status(404);
  next(error);
};

module.exports = { notFound };
