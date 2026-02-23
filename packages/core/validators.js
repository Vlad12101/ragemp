function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeString(value) {
  if (typeof value !== 'string') return '';
  return value.trim();
}

function isValidUsername(username) {
  if (!isNonEmptyString(username)) return false;
  const clean = sanitizeString(username);
  return clean.length >= 3 && clean.length <= 24 && /^[a-zA-Z0-9_]+$/.test(clean);
}

function isValidPassword(password) {
  return isNonEmptyString(password) && password.length >= 6 && password.length <= 64;
}

module.exports = {
  isNonEmptyString,
  sanitizeString,
  isValidUsername,
  isValidPassword,
};
