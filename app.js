const express = require('express');
const authRoutes = require('./routes/authRoutes');
const { SERVER_PORT } = require('./config/constants');

const app = express();

// Parse JSON request bodies
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ message: 'OTP Auth System is running' });
});

// Auth routes
app.use('/auth', authRoutes);

// Start server
app.listen(SERVER_PORT, () => {
  console.log(`Server running on http://localhost:${SERVER_PORT}`);
});

module.exports = app;
