/**
 * Utility script to clean up duplicate quiz attempts
 *
 * This script identifies and removes duplicate quiz attempts from the database.
 * It keeps the oldest entry for each set of duplicates.
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const QuizAttempt = require('../models/Quiz');
const User = require('../models/User');

// Load environment variables
dotenv.config();

// Get MongoDB URI from environment variables
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/periodic_table';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected for cleanup'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

/**
 * Find and remove duplicate quiz attempts
 * Keeps the oldest entry for each set of duplicates
 */
const cleanupDuplicateQuizAttempts = async () => {
  try {
    console.log('Starting duplicate quiz attempts cleanup...');

    // Get all users
    const users = await User.find({});
    console.log(`Found ${users.length} users to process`);

    let totalDuplicatesRemoved = 0;

    // Process each user
    for (const user of users) {
      console.log(`Processing user: ${user.username} (${user._id})`);

      // Get all quiz attempts for this user
      const quizAttempts = await QuizAttempt.find({ user: user._id }).sort({ createdAt: 1 });
      console.log(`User has ${quizAttempts.length} quiz attempts`);

      if (quizAttempts.length <= 1) {
        console.log('No duplicates possible, skipping...');
        continue;
      }

      // Track seen attempts by their properties
      const seenAttempts = new Map();
      const duplicatesToRemove = [];

      // Find duplicates (same score, totalQuestions, and createdAt within 5 seconds)
      for (const attempt of quizAttempts) {
        // Create a key based on quiz properties
        const createdAtMinutes = Math.floor(new Date(attempt.createdAt).getTime() / (1000 * 60));
        const key = `${attempt.score}-${attempt.totalQuestions}-${attempt.quizType}-${createdAtMinutes}`;

        if (seenAttempts.has(key)) {
          // This is a duplicate, mark for removal
          duplicatesToRemove.push(attempt._id);
        } else {
          // First time seeing this attempt
          seenAttempts.set(key, attempt._id);
        }
      }

      console.log(`Found ${duplicatesToRemove.length} duplicates to remove`);

      // Remove duplicates from database
      if (duplicatesToRemove.length > 0) {
        const result = await QuizAttempt.deleteMany({ _id: { $in: duplicatesToRemove } });
        console.log(`Removed ${result.deletedCount} duplicate quiz attempts`);
        totalDuplicatesRemoved += result.deletedCount;

        // Update user's quiz history to remove references to deleted attempts
        const userQuizHistory = user.quizHistory.filter(history => {
          return !duplicatesToRemove.some(id => id.equals(history.id));
        });

        user.quizHistory = userQuizHistory;
        await user.save();
        console.log(`Updated user's quiz history`);
      }
    }

    console.log(`Cleanup complete. Removed ${totalDuplicatesRemoved} duplicate quiz attempts.`);
    return totalDuplicatesRemoved;
  } catch (error) {
    console.error('Error cleaning up duplicate quiz attempts:', error);
    throw error;
  }
};

// Run the cleanup if this script is executed directly
if (require.main === module) {
  cleanupDuplicateQuizAttempts()
    .then(count => {
      console.log(`Successfully removed ${count} duplicate quiz attempts`);
      process.exit(0);
    })
    .catch(err => {
      console.error('Cleanup failed:', err);
      process.exit(1);
    });
} else {
  // Export for use in other files
  module.exports = cleanupDuplicateQuizAttempts;
}
