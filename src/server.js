const path = require("node:path");
const express = require("express");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");

const { env } = require("./config/env");
const { buildLogger, buildConsoleLogger } = require("./config/logger");
const { requestContext } = require("./middleware/requestContext");
const { securityHeaders, basicRateLimit } = require("./middleware/security");
const { themeLocals, validateThemeChange, themeChangeHandler } = require("./middleware/theme");
const { indexRouter } = require("./routes/index");
const { blogRouter } = require("./routes/blog");

const logger = buildLogger({ level: env.logLevel });
const consoleLogger = buildConsoleLogger({ level: env.logLevel });

const app = express();

if (env.trustProxy) app.set("trust proxy", 1);

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "..", "views"));

app.use(express.urlencoded({ extended: false, limit: "25kb" }));
app.use(express.json({ limit: "25kb" }));
app.use(cookieParser());

app.use(requestContext(logger));

app.use(
  morgan("combined", {
    stream: {
      write: (line) => {
        // morgan already includes newline; trim for nicer logs
        consoleLogger.info(line.trim());
      }
    }
  })
);

app.use(securityHeaders());
app.use(basicRateLimit({ logger }));

app.use(themeLocals());

app.use("/public", express.static(path.join(__dirname, "..", "public"), { maxAge: "1h", etag: true }));

app.post("/theme", validateThemeChange, themeChangeHandler({ logger }));

app.use(indexRouter());
app.use(blogRouter({ logger }));

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "shinobi", env: env.nodeEnv });
});

app.use((req, res) => {
  res.status(404).render("pages/404", { pageTitle: "Not Found", metaDescription: "Not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  logger.error("app.unhandled_error", {
    requestId: req.requestId,
    path: req.path,
    method: req.method,
    err
  });

  res.status(500).render("pages/error", {
    pageTitle: "Server Error",
    metaDescription: "Server error.",
    statusCode: 500,
    message: "Something went wrong."
  });
});

app.listen(env.port, () => {
  consoleLogger.info(`Shinobi listening on http://localhost:${env.port}`);
});


