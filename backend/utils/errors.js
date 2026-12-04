module.exports.httpError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });
