const { MAX_SEND_REQUESTS, SEND_RATE_WINDOW_MS } = require('../config/constants');

/**
 * In-memory send-rate tracker.
 * Tracks per-identifier: array of timestamps when /auth/send was called.
 */
const sendLog = new Map();

/**
 * Middleware: enforces max send requests per identifier per time window.
 * Must be applied to POST /auth/send.
 */
function sendRateLimiter(req, res, next) {
  const { identifier } = req.body;

  if (!identifier) {
    return res.status(400).json({ message: 'identifier is required' });
  }

  const now = Date.now();
  const windowStart = now - SEND_RATE_WINDOW_MS;

  // Get existing timestamps for this identifier
  let timestamps = sendLog.get(identifier) || [];

  // Filter out entries outside the current window
  timestamps = timestamps.filter((t) => t > windowStart);

  if (timestamps.length >= MAX_SEND_REQUESTS) {
    return res.status(429).json({
      message: `Rate limit exceeded. Max ${MAX_SEND_REQUESTS} OTP requests per ${SEND_RATE_WINDOW_MS / 60000} minutes.`,
    });
  }

  // Record this request
  timestamps.push(now);
  sendLog.set(identifier, timestamps);

  next();
}

module.exports = { sendRateLimiter };
