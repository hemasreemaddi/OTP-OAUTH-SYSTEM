const crypto = require('crypto');

/**
 * Hashes an OTP using SHA-256.
 * SHA-256 is sufficient here because OTPs are short-lived (10 min)
 * and brute-force is blocked after 5 attempts.
 */
function hashOTP(code) {
  return crypto.createHash('sha256').update(code).digest('hex');
}

module.exports = { hashOTP };
