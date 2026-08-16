export const notFoundHandler = (req, res, next) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (err, req, res, next) => {
  console.error('[Error Handler]', err);

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const formattedErrors = {};
    Object.keys(err.errors).forEach((field) => {
      formattedErrors[field] = err.errors[field].message;
    });
    return res.status(400).json({
      error: 'Validation Error',
      errors: formattedErrors,
    });
  }

  // Mongoose Duplicate Key Error (E11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0] || 'field';
    const value = err.keyValue[field];
    return res.status(409).json({
      error: 'Conflict',
      errors: { [field]: `An entry with this ${field} ('${value}') already exists` },
    });
  }

  // Mongoose Invalid ObjectId Cast Error
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({
      error: `Invalid ID format for ${err.path}`,
    });
  }

  const statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  
  res.status(statusCode).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
