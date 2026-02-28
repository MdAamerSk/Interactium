const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  score: {
    type: Number,
    required: true
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    required: true
  },
  quizType: {
    type: String,
    enum: ['mcq', 'flashcard'],
    required: true
  },
  questions: [{
    question: {
      type: String,
      required: true
    },
    options: [String],
    correctAnswer: {
      type: String,
      required: true
    },
    userAnswer: {
      type: String
    },
    isCorrect: {
      type: Boolean,
      required: true
    }
  }],
  duration: {
    type: Number,  // in seconds
    required: true
  },
  quizIdentifier: {
    type: String,
    sparse: true,
    index: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
