const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

function securityHeaders() {
  return helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "script-src": ["'self'"],
        "style-src": ["'self'"],
        "img-src": ["'self'", "data:"]
      }
    },
    crossOriginEmbedderPolicy: false
  });
}

function basicRateLimit({ logger }) {
  return rateLimit({
    windowMs: 60_000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
      logger.info("security.rate_limit.blocked", {
        requestId: req.requestId,
        ip: req.ip,
        path: req.path,
        method: req.method,
        limit: options.max,
        windowMs: options.windowMs
      });

      res.status(options.statusCode).send("Too many requests. Please try again later.");
    }
  });
}

module.exports = { securityHeaders, basicRateLimit };


