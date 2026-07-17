const { generateOTP } = require('../utils/generateOTP');
const { hashOTP } = require('../utils/hashOTP');
const { generateSessionToken } = require('../utils/sessionToken');
const { saveOTP, getOTP } = require('../models/otpStore');
const { OTP_EXPIRY_MS, MAX_VERIFY_ATTEMPTS } = require('../config/constants');

/**
 * Creates a new OTP for the given identifier.
 * Logs the plaintext OTP to console (no real SMS/email integration).
 * Stores only the hash.
 */
function createOTP(identifier) {
  const code = generateOTP();
  const hash = hashOTP(code);
  const now = Date.now();

  const otpRecord = {
    hash,
    createdAt: now,
    expiresAt: now + OTP_EXPIRY_MS,
    used: false,
    attempts: 0,
  };

  saveOTP(identifier, otpRecord);

  // Log OTP to console for development (no real provider)
  console.log(`[OTP] Code for ${identifier}: ${code}`);

  return code;
}

/**
 * Verifies the submitted code against the stored hash.
 * Enforces expiry, used flag, and attempt limits.
 *
 * Returns: { success, status, message, session_token?, attempts_remaining? }
 */
function verifyOTP(identifier, code) {
  const record = getOTP(identifier);

  // No OTP found for this identifier
  if (!record) {
    return {
      success: false,
      status: 400,
      message: 'No OTP found for this identifier. Please request a new code.',
    };
  }

  // Check if attempt limit already reached
  if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
    return {
      success: false,
      status: 429,
      message: 'Too many incorrect attempts. This OTP has been locked. Please request a new code.',
    };
  }

  // Check if already used
  if (record.used) {
    return {
      success: false,
      status: 400,
      message: 'This code has already been used. Please request a new code.',
    };
  }

  // Check expiry
  if (Date.now() > record.expiresAt) {
    return {
      success: false,
      status: 400,
      message: 'OTP has expired. Please request a new code.',
    };
  }

  // Hash the submitted code and compare
  const submittedHash = hashOTP(code);

  if (submittedHash !== record.hash) {
    // Increment attempt counter
    record.attempts += 1;
    const remaining = MAX_VERIFY_ATTEMPTS - record.attempts;

    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      return {
        success: false,
        status: 429,
        message: 'Too many incorrect attempts. This OTP has been locked. Please request a new code.',
        attempts_remaining: 0,
      };
    }

    return {
      success: false,
      status: 400,
      message: 'Invalid or expired code',
      attempts_remaining: remaining,
    };
  }

  // Successful verification — immediately invalidate
  record.used = true;
  const sessionToken = generateSessionToken();

  return {
    success: true,
    status: 200,
    message: 'Verified',
    session_token: sessionToken,
  };
}

module.exports = { createOTP, verifyOTP };
