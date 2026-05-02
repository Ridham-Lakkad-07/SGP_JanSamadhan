import { sendError } from '../utils/apiResponse.js';

export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Something went wrong';

  if (statusCode >= 500) {
    console.error(err);
  }

  return sendError(res, message, statusCode, err.details || {});
};
