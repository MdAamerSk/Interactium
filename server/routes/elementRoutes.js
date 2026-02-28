const express = require('express');
const router = express.Router();
const {
  getElements,
  getElementById,
  getElementByAtomicNumber,
  getElementsByCategory,
  getElementsByState,
  createElement,
  updateElement,
  deleteElement
} = require('../controllers/elementController');
const { auth, admin } = require('../middleware/auth');

// Public routes
router.get('/', getElements);
router.get('/:id', getElementById);
router.get('/atomic/:atomicNumber', getElementByAtomicNumber);
router.get('/category/:category', getElementsByCategory);
router.get('/state/:state', getElementsByState);

// Admin routes
router.post('/', auth, admin, createElement);
router.put('/:id', auth, admin, updateElement);
router.delete('/:id', auth, admin, deleteElement);

module.exports = router;
