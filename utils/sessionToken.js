const crypto = require('crypto');

/**
 * Generates a cryptographically secure opaque session token.
 */
function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

module.exports = { generateSessionToken };
