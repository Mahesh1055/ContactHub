export function notFound(_req, _res, next) {
  next(Object.assign(new Error('Route not found.'), { status: 404 }));
}

export function errorHandler(error, _req, res, _next) {
  let status = error.status || 500;
  let message = status === 500 ? 'An unexpected error occurred.' : error.message;

  if (error.name === 'ValidationError') {
    status = 400;
    message = error.message;
  } else if (error.code === 11000) {
    status = 409;
    message = 'An account with that email already exists.';
  }

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({ message });
}
