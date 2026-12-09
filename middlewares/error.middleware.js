const custom_error = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (!(err.status >= 400 && err.status < 500)) console.error(err);
  const code = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(code).json({
    message: code === 500 ? "Internal server error" : "Invalid request",
  });
};

module.exports = custom_error;
