const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  register,
  login,
  refreshToken,
  logout,
  me,
  forgotPassword,
  resetPassword
} = require('../controllers/authController');

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected routes
router.post('/refresh-token', auth, refreshToken);
router.post('/logout', auth, logout);
router.get('/me', auth, me);

module.exports = router;
