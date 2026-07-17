const crypto = require('crypto');
const { OTP_LENGTH } = require('../config/constants');

/**
 * Generates a cryptographically secure random 6-digit OTP
 * using Node.js crypto.randomInt (CSPRNG).
 */
function generateOTP() {
  const min = Math.pow(10, OTP_LENGTH - 1);  // 100000
  const max = Math.pow(10, OTP_LENGTH);       // 1000000
  const otp = crypto.randomInt(min, max);
  return otp.toString();
}

module.exports = { generateOTP };
