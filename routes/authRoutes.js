const express = require('express');
const router = express.Router();

const { sendOTP, verifyOTPHandler } = require('../controllers/authController');
const { sendRateLimiter } = require('../middleware/rateLimiter');

// POST /auth/send — send rate limiter applied
router.post('/send', sendRateLimiter, sendOTP);

// POST /auth/verify
router.post('/verify', verifyOTPHandler);

module.exports = router;
