/**
 * In-memory OTP store.
 * Each entry is keyed by identifier (email/phone) and contains:
 *   - hash:       SHA-256 hash of the OTP code
 *   - createdAt:  timestamp of generation
 *   - expiresAt:  timestamp when OTP expires
 *   - used:       boolean flag, set true after successful verification
 *   - attempts:   count of incorrect verify attempts
 */

const store = new Map();

function saveOTP(identifier, otpRecord) {
  store.set(identifier, otpRecord);
}

function getOTP(identifier) {
  return store.get(identifier) || null;
}

function deleteOTP(identifier) {
  store.delete(identifier);
}

module.exports = { saveOTP, getOTP, deleteOTP };
