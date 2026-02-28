const Element = require('../models/Element');

// Get all elements
const getElements = async (req, res) => {
  try {
    console.log('Fetching all elements from database...');
    const elements = await Element.find({});
    console.log(`Found ${elements.length} elements`);

    // Add CORS headers explicitly
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    res.json(elements);
    console.log('Elements sent successfully');
  } catch (error) {
    console.error('Error fetching elements:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get element by ID
const getElementById = async (req, res) => {
  try {
    const element = await Element.findById(req.params.id);

    if (element) {
      res.json(element);
    } else {
      res.status(404).json({ message: 'Element not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get element by atomic number
const getElementByAtomicNumber = async (req, res) => {
  try {
    const element = await Element.findOne({ number: req.params.atomicNumber });

    if (element) {
      res.json(element);
    } else {
      res.status(404).json({ message: 'Element not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get elements by category
const getElementsByCategory = async (req, res) => {
  try {
    const elements = await Element.find({ category: req.params.category });
    res.json(elements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get elements by state
const getElementsByState = async (req, res) => {
  try {
    const elements = await Element.find({ phase: req.params.state });
    res.json(elements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new element (admin only)
const createElement = async (req, res) => {
  try {
    const element = new Element(req.body);
    const createdElement = await element.save();
    res.status(201).json(createdElement);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update an element (admin only)
const updateElement = async (req, res) => {
  try {
    const element = await Element.findById(req.params.id);

    if (element) {
      Object.keys(req.body).forEach(key => {
        element[key] = req.body[key];
      });

      const updatedElement = await element.save();
      res.json(updatedElement);
    } else {
      res.status(404).json({ message: 'Element not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete an element (admin only)
const deleteElement = async (req, res) => {
  try {
    const element = await Element.findById(req.params.id);

    if (element) {
      await element.remove();
      res.json({ message: 'Element removed' });
    } else {
      res.status(404).json({ message: 'Element not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getElements,
  getElementById,
  getElementByAtomicNumber,
  getElementsByCategory,
  getElementsByState,
  createElement,
  updateElement,
  deleteElement
};
