const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const {
  getProfile,
  updateProfile,
  changePassword,
  getDashboard,
  deleteAccount,
  exportData
} = require('../controllers/userController');

// Get user profile
router.get('/profile', auth, getProfile);

// Update user profile
router.put('/profile', auth, updateProfile);

// Change password
router.put('/change-password', auth, changePassword);

// Get dashboard data with stats
router.get('/dashboard', auth, getDashboard);

// Export user data
router.get('/export', auth, exportData);

// Delete user account
router.delete('/account', auth, deleteAccount);

// Legacy routes for backward compatibility
router.put('/edit-profile', auth, updateProfile);
router.delete('/delete-account', auth, deleteAccount);

module.exports = router;
