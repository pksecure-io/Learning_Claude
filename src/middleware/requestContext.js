const crypto = require("node:crypto");

function requestContext(logger) {
  return function requestContextMiddleware(req, res, next) {
    const requestId = crypto.randomUUID();
    req.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);

    req.log = logger.child({
      requestId,
      method: req.method,
      path: req.path
    });

    next();
  };
}

module.exports = { requestContext };


