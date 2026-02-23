function now() {
  return new Date().toISOString();
}

function logInfo(message) {
  console.log(`[INFO] ${now()} ${message}`);
}

function logWarn(message) {
  console.warn(`[WARN] ${now()} ${message}`);
}

function logError(message) {
  console.error(`[ERROR] ${now()} ${message}`);
}

module.exports = {
  logInfo,
  logWarn,
  logError,
};
