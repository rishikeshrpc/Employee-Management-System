const sendSuccess = (res, message, data = {}, pagination = null) => {
  const response = {
    success: true,
    message,
    data
  };
  if (pagination) {
    response.pagination = pagination;
  }
  return res.status(200).json(response);
};

const sendCreated = (res, message, data = {}) => {
  return res.status(201).json({
    success: true,
    message,
    data
  });
};

const sendError = (res, message, statusCode = 500, errors = []) => {
  const response = {
    success: false,
    message
  };
  if (errors.length > 0) {
    response.errors = errors;
  }
  return res.status(statusCode).json(response);
};

module.exports = {
  sendSuccess,
  sendCreated,
  sendError
};
