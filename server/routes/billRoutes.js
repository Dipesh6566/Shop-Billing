const express = require('express');
const router = express.Router();
const {
  createBill,
  getBills,
  getBillById
} = require('../controllers/billController');
const { protect } = require('../middleware/authMiddleware');

// Route to create a new bill (Any logged-in user: admin or staff)
router.post('/', protect, createBill);

// Route to get paginated bills (Admin sees all; Staff sees only their own)
router.get('/', protect, getBills);

// Route to get a specific bill by ID (Admin sees any; Staff sees only their own)
router.get('/:id', protect, getBillById);

module.exports = router;
