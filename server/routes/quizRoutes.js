const express = require('express');
const router = express.Router();
const {
  saveQuizAttempt,
  getUserQuizAttempts,
  getQuizAttemptById,
  generateQuizQuestions,
  getAllQuizAttempts,
  cleanupDuplicateQuizAttempts
} = require('../controllers/quizController');
const { auth, admin } = require('../middleware/auth');

// Public routes
router.get('/questions', generateQuizQuestions);

// Protected routes
router.post('/attempt', auth, saveQuizAttempt);
router.get('/attempts', auth, getUserQuizAttempts);
router.get('/attempt/:id', auth, getQuizAttemptById);

// Admin routes
router.get('/all-attempts', auth, admin, getAllQuizAttempts);
router.post('/cleanup-duplicates', auth, admin, cleanupDuplicateQuizAttempts);

module.exports = router;
