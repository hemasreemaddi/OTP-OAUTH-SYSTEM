module.exports = {
  OTP_EXPIRY_MS: 10 * 60 * 1000,         // 10 minutes
  MAX_VERIFY_ATTEMPTS: 5,                 // lock OTP after 5 incorrect attempts
  MAX_SEND_REQUESTS: 3,                   // max 3 send requests per window
  SEND_RATE_WINDOW_MS: 10 * 60 * 1000,   // 10-minute window for send rate limit
  OTP_LENGTH: 6,                          // 6-digit OTP
  SERVER_PORT: 3000,
};
