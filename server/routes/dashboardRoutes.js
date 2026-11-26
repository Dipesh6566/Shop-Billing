const express = require('express');
const router = express.Router();
const {
  getSummary,
  getSalesLast7Days,
  getTopProducts
} = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Route to get high-level sales and inventory summary (Admin only)
router.get('/summary', protect, adminOnly, getSummary);

// Route to get last 7 days sales data for charts (Admin only)
router.get('/sales-last-7-days', protect, adminOnly, getSalesLast7Days);

// Route to get top 5 products by quantity sold (Admin only)
router.get('/top-products', protect, adminOnly, getTopProducts);

module.exports = router;
