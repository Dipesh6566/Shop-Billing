const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  adminTest
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Public route to register a new user
router.post('/register', register);

// Public route to log in and receive a JWT token
router.post('/login', login);

// Protected route to get the logged-in user's profile
router.get('/me', protect, getMe);

// Protected admin-only route to test admin authorization
router.get('/admin-test', protect, adminOnly, adminTest);

module.exports = router;
