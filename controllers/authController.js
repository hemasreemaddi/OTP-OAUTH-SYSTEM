const { createOTP, verifyOTP } = require('../services/otpService');

/**
 * POST /auth/send
 * Request body: { "identifier": "user@example.com" }
 */
function sendOTP(req, res) {
  const { identifier } = req.body;

  if (!identifier) {
    return res.status(400).json({ message: 'identifier is required' });
  }

  createOTP(identifier);

  return res.status(200).json({
    message: `OTP sent to ${identifier}`,
  });
}

/**
 * POST /auth/verify
 * Request body: { "identifier": "user@example.com", "code": "123456" }
 */
function verifyOTPHandler(req, res) {
  const { identifier, code } = req.body;

  if (!identifier || !code) {
    return res.status(400).json({ message: 'identifier and code are required' });
  }

  const result = verifyOTP(identifier, code);

  const response = { message: result.message };

  if (result.session_token) {
    response.session_token = result.session_token;
  }

  if (result.attempts_remaining !== undefined) {
    response.attempts_remaining = result.attempts_remaining;
  }

  return res.status(result.status).json(response);
}

module.exports = { sendOTP, verifyOTPHandler };
