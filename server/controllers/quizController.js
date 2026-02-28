const QuizAttempt = require('../models/Quiz');
const Element = require('../models/Element');

// Save quiz attempt
const saveQuizAttempt = async (req, res) => {
  try {
    console.log('Saving quiz attempt for user:', req.user._id);
    const { score, totalQuestions, correctAnswers, quizType, questions, duration, quizIdentifier } = req.body;

    console.log('Quiz data received:', {
      score,
      totalQuestions,
      correctAnswers,
      quizType,
      duration,
      questionsCount: questions?.length,
      quizIdentifier
    });

    // Check for duplicate submission if quizIdentifier is provided
    if (quizIdentifier) {
      const existingAttempt = await QuizAttempt.findOne({
        user: req.user._id,
        quizIdentifier
      });

      if (existingAttempt) {
        console.log('Duplicate quiz submission detected:', quizIdentifier);
        return res.status(200).json({
          message: 'Quiz already saved',
          quizAttempt: existingAttempt,
          duplicate: true
        });
      }
    }

    // Create and save the quiz attempt
    const quizAttempt = new QuizAttempt({
      user: req.user._id,
      score,
      totalQuestions,
      correctAnswers,
      quizType,
      questions,
      duration,
      quizIdentifier
    });

    const savedAttempt = await quizAttempt.save();
    console.log('Quiz attempt saved with ID:', savedAttempt._id);

    // Update the user's quiz history
    const User = require('../models/User');
    const user = await User.findById(req.user._id);

    if (!user) {
      console.error('User not found:', req.user._id);
      return res.status(404).json({ message: 'User not found' });
    }

    // Add the quiz to the user's history
    user.quizHistory.push({
      date: new Date(),
      score: score,
      type: quizType,
      id: savedAttempt._id // Add the ID reference to the quiz attempt
    });

    await user.save();
    console.log('User quiz history updated');

    res.status(201).json(savedAttempt);
  } catch (error) {
    console.error('Error saving quiz attempt:', error);
    res.status(400).json({ message: error.message });
  }
};

// Get user's quiz attempts
const getUserQuizAttempts = async (req, res) => {
  try {
    const quizAttempts = await QuizAttempt.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json(quizAttempts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get quiz attempt by ID
const getQuizAttemptById = async (req, res) => {
  try {
    const quizAttempt = await QuizAttempt.findById(req.params.id);

    if (!quizAttempt) {
      return res.status(404).json({ message: 'Quiz attempt not found' });
    }

    // Check if the quiz attempt belongs to the user or user is admin
    if (quizAttempt.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(quizAttempt);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Generate random quiz questions
const generateQuizQuestions = async (req, res) => {
  try {
    console.log('generateQuizQuestions called with query:', req.query);
    const { count = 10, type = 'mcq' } = req.query;
    console.log(`Generating ${count} ${type} questions`);

    // Check if Element model is available
    if (!Element) {
      console.error('Element model is not defined');
      return res.status(500).json({ message: 'Element model is not defined' });
    }

    try {
      // Get random elements
      console.log('Fetching random elements from database...');
      const elements = await Element.aggregate([
        { $sample: { size: parseInt(count) } }
      ]);
      console.log(`Found ${elements.length} random elements`);

      let questions = [];

      if (type === 'mcq') {
        // Generate MCQ questions
        console.log('Fetching all elements for MCQ options...');
        const allElements = await Element.find({}, 'name symbol number');
        console.log(`Found ${allElements.length} total elements`);

        questions = elements.map(element => {
          // Get 3 random wrong options
          const wrongOptions = allElements
            .filter(e => e._id.toString() !== element._id.toString())
            .sort(() => 0.5 - Math.random())
            .slice(0, 3)
            .map(e => e.name);

          // Create options array with correct answer and shuffle
          const options = [...wrongOptions, element.name].sort(() => 0.5 - Math.random());

          return {
            question: `Which element has atomic number ${element.number}?`,
            options,
            correctAnswer: element.name,
            elementId: element._id
          };
        });
      } else if (type === 'flashcard') {
        // Generate flashcard questions
        questions = elements.map(element => ({
          question: element.symbol,
          correctAnswer: element.name,
          elementId: element._id
        }));
      }

      console.log(`Generated ${questions.length} questions`);
      res.json(questions);
    } catch (dbError) {
      console.error('Database error:', dbError);
      res.status(500).json({ message: 'Database error: ' + dbError.message });
    }
  } catch (error) {
    console.error('Error in generateQuizQuestions:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get all quiz attempts (admin only)
const getAllQuizAttempts = async (req, res) => {
  try {
    const quizAttempts = await QuizAttempt.find({})
      .populate('user', 'username email')
      .sort({ createdAt: -1 });

    res.json(quizAttempts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Clean up duplicate quiz attempts
const cleanupDuplicateQuizAttempts = async (req, res) => {
  try {
    // Only allow admins to run this operation
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const cleanup = require('../utils/cleanupDuplicates');
    const count = await cleanup();

    res.json({
      message: 'Duplicate quiz attempts cleanup completed',
      removedCount: count
    });
  } catch (error) {
    console.error('Error cleaning up duplicate quiz attempts:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  saveQuizAttempt,
  getUserQuizAttempts,
  getQuizAttemptById,
  generateQuizQuestions,
  getAllQuizAttempts,
  cleanupDuplicateQuizAttempts
};
