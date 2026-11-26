const express = require('express');
const router = express.Router();
const {
  createProduct,
  getProducts,
  getLowStockProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Route to create a product (Admin only)
router.post('/', protect, adminOnly, createProduct);

// Route to get all products with search, category filter, and pagination (Any logged-in user)
router.get('/', protect, getProducts);

// Route to get products where stock <= lowStockLimit (Any logged-in user)
// NOTE: Must be defined before /:id so Express does not treat "low-stock" as an id parameter
router.get('/low-stock', protect, getLowStockProducts);

// Route to get a single product by ID (Any logged-in user)
router.get('/:id', protect, getProductById);

// Route to update a product by ID (Admin only)
router.put('/:id', protect, adminOnly, updateProduct);

// Route to delete a product by ID (Admin only)
router.delete('/:id', protect, adminOnly, deleteProduct);

module.exports = router;
