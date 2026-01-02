const fs = require("node:fs");
const path = require("node:path");
const winston = require("winston");

function ensureLogsDir() {
  const logsDir = path.join(process.cwd(), "logs");
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });
  return logsDir;
}

function buildLogger({ level }) {
  const logsDir = ensureLogsDir();

  return winston.createLogger({
    level,
    defaultMeta: { service: "shinobi" },
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
    ),
    transports: [
      new winston.transports.File({
        filename: path.join(logsDir, "app.log"),
        maxsize: 5_000_000,
        maxFiles: 3
      }),
      new winston.transports.File({
        filename: path.join(logsDir, "security.log"),
        level: "info",
        maxsize: 5_000_000,
        maxFiles: 5
      })
    ]
  });
}

function buildConsoleLogger({ level }) {
  return winston.createLogger({
    level,
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.timestamp(),
      winston.format.printf(({ level: lvl, message, timestamp, ...meta }) => {
        const metaStr =
          meta && Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : "";
        return `${timestamp} ${lvl}: ${message}${metaStr}`;
      })
    ),
    transports: [new winston.transports.Console()]
  });
}

module.exports = { buildLogger, buildConsoleLogger };


