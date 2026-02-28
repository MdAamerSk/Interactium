const mongoose = require('mongoose');

const flashcardSchema = new mongoose.Schema({
  front: {
    text: {
      type: String,
      required: true
    },
    image: {
      type: String, // URL to image
      default: ''
    },
    audio: {
      type: String, // URL to audio
      default: ''
    },
    video: {
      type: String, // URL to video
      default: ''
    }
  },
  back: {
    text: {
      type: String,
      required: true
    },
    image: {
      type: String, // URL to image
      default: ''
    },
    audio: {
      type: String, // URL to audio
      default: ''
    },
    video: {
      type: String, // URL to video
      default: ''
    }
  },
  hint: {
    type: String,
    default: ''
  },
  tags: [{
    type: String,
    trim: true
  }],
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Add text search index
flashcardSchema.index({
  'front.text': 'text',
  'back.text': 'text',
  'hint': 'text',
  'tags': 'text'
});

module.exports = mongoose.model('Flashcard', flashcardSchema);
