const Flashcard = require('../models/Flashcard');

// Get a flashcard by ID
const getFlashcardById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the flashcard
    const flashcard = await Flashcard.findById(id)
      .populate('creator', 'username profile.avatar')
      .lean();
    
    if (!flashcard) {
      return res.status(404).json({ message: 'Flashcard not found' });
    }
    
    res.json(flashcard);
  } catch (error) {
    console.error('Error fetching flashcard:', error);
    res.status(500).json({ message: error.message });
  }
};

// Update a flashcard
const updateFlashcard = async (req, res) => {
  try {
    const { id } = req.params;
    const { front, back, hint, tags, isPublic } = req.body;
    
    // Find the flashcard
    const flashcard = await Flashcard.findById(id);
    
    if (!flashcard) {
      return res.status(404).json({ message: 'Flashcard not found' });
    }
    
    // Check if user has permission to update this flashcard
    if (flashcard.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this flashcard' });
    }
    
    // Update the flashcard
    flashcard.front = front || flashcard.front;
    flashcard.back = back || flashcard.back;
    flashcard.hint = hint !== undefined ? hint : flashcard.hint;
    flashcard.tags = tags || flashcard.tags;
    flashcard.isPublic = isPublic !== undefined ? isPublic : flashcard.isPublic;
    
    const updatedFlashcard = await flashcard.save();
    
    res.json(updatedFlashcard);
  } catch (error) {
    console.error('Error updating flashcard:', error);
    res.status(500).json({ message: error.message });
  }
};

// Delete a flashcard
const deleteFlashcard = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the flashcard
    const flashcard = await Flashcard.findById(id);
    
    if (!flashcard) {
      return res.status(404).json({ message: 'Flashcard not found' });
    }
    
    // Check if user has permission to delete this flashcard
    if (flashcard.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this flashcard' });
    }
    
    // Delete the flashcard
    await flashcard.remove();
    
    res.json({ message: 'Flashcard deleted successfully' });
  } catch (error) {
    console.error('Error deleting flashcard:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFlashcardById,
  updateFlashcard,
  deleteFlashcard
};
