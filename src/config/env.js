function readBool(value, defaultValue) {
  if (value === undefined || value === null || value === "") return defaultValue;
  const normalized = String(value).trim().toLowerCase();
  if (["1", "true", "yes", "y", "on"].includes(normalized)) return true;
  if (["0", "false", "no", "n", "off"].includes(normalized)) return false;
  return defaultValue;
}

function readInt(value, defaultValue) {
  if (value === undefined || value === null || value === "") return defaultValue;
  const n = Number.parseInt(String(value), 10);
  return Number.isFinite(n) ? n : defaultValue;
}

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: readInt(process.env.PORT, 3000),
  logLevel: process.env.LOG_LEVEL || "info",
  trustProxy: readBool(process.env.TRUST_PROXY, false)
};

module.exports = { env };


