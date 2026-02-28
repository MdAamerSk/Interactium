const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getUserProfile,
  updatePreferences,
  updateProfile,
  updateAvatar,
  uploadAvatar
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected routes
router.get('/profile', auth, getUserProfile);
router.put('/preferences', auth, updatePreferences);
router.put('/profile', auth, updateProfile);
router.put('/avatar', auth, updateAvatar);
router.post('/avatar/upload', auth, upload.single('avatar'), uploadAvatar);

module.exports = router;
