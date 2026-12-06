const errorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const message = statusCode >= 500 ? "An unexpected server error occurred." : error.message;

  if (statusCode >= 500) console.error("Unhandled request error.");

  return res.status(statusCode).json({ success: false, message });
};

export default errorHandler;
