const mongoose = require('mongoose');
const Product = require('../models/Product');

// Creates a new product in the database and associates it with the admin user who created it
// This allows admins to add inventory items with initial stock, category, and pricing details
const createProduct = async (req, res) => {
  try {
    const { name, category, price, stock, lowStockLimit } = req.body;

    // Validate presence of required fields
    if (!name || !category || price === undefined || price === null) {
      return res.status(400).json({
        message: 'Please provide name, category, and price'
      });
    }

    // Validate numeric constraints
    if (typeof price !== 'number' || price < 0) {
      return res.status(400).json({
        message: 'Price must be a number greater than or equal to 0'
      });
    }

    if (stock !== undefined && (typeof stock !== 'number' || stock < 0)) {
      return res.status(400).json({
        message: 'Stock must be a number greater than or equal to 0'
      });
    }

    if (
      lowStockLimit !== undefined &&
      (typeof lowStockLimit !== 'number' || lowStockLimit < 0)
    ) {
      return res.status(400).json({
        message: 'Low stock limit must be a number greater than or equal to 0'
      });
    }

    // Create product referencing the authenticated admin
    const product = await Product.create({
      name,
      category,
      price,
      stock: stock !== undefined ? stock : 0,
      lowStockLimit: lowStockLimit !== undefined ? lowStockLimit : 5,
      createdBy: req.user._id
    });

    return res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error creating product: ${error.message}`
    });
  }
};

// Fetches a paginated list of products supporting optional case-insensitive search and exact category filter
// This enables staff and admins to browse, search, and paginate through shop catalog efficiently
const getProducts = async (req, res) => {
  try {
    const { search, category } = req.query;

    const query = {};

    // Filter by product name (case-insensitive partial match)
    if (search && search.trim() !== '') {
      query.name = { $regex: search.trim(), $options: 'i' };
    }

    // Filter by exact category
    if (category && category.trim() !== '') {
      query.category = category.trim();
    }

    // Parse pagination parameters with safe defaults
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    // Count matching documents and calculate total pages
    const totalProducts = await Product.countDocuments(query);
    const totalPages = Math.ceil(totalProducts / limit) || 1;

    // Fetch the products for the current page
    const products = await Product.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email role');

    return res.status(200).json({
      products,
      page,
      totalPages,
      totalProducts
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error fetching products: ${error.message}`
    });
  }
};

// Returns all products where current stock is less than or equal to the lowStockLimit
// This helps shop employees identify inventory items that need immediate restocking
const getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ['$stock', '$lowStockLimit'] }
    })
      .sort({ stock: 1 })
      .populate('createdBy', 'name email role');

    return res.status(200).json({
      count: products.length,
      products
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error fetching low-stock products: ${error.message}`
    });
  }
};

// Retrieves a single product by its MongoDB ObjectId
// This allows users to view the complete details of a specific product item
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid product ID format'
      });
    }

    const product = await Product.findById(id).populate('createdBy', 'name email role');

    if (!product) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    return res.status(200).json({
      product
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error fetching product: ${error.message}`
    });
  }
};

// Updates fields of an existing product by ID
// This gives administrators the ability to adjust pricing, stock quantities, and names
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid product ID format'
      });
    }

    const { price, stock, lowStockLimit } = req.body;

    // Validate numbers if they are being updated
    if (price !== undefined && (typeof price !== 'number' || price < 0)) {
      return res.status(400).json({
        message: 'Price must be a number greater than or equal to 0'
      });
    }

    if (stock !== undefined && (typeof stock !== 'number' || stock < 0)) {
      return res.status(400).json({
        message: 'Stock must be a number greater than or equal to 0'
      });
    }

    if (
      lowStockLimit !== undefined &&
      (typeof lowStockLimit !== 'number' || lowStockLimit < 0)
    ) {
      return res.status(400).json({
        message: 'Low stock limit must be a number greater than or equal to 0'
      });
    }

    const updatedProduct = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    }).populate('createdBy', 'name email role');

    if (!updatedProduct) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    return res.status(200).json({
      message: 'Product updated successfully',
      product: updatedProduct
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error updating product: ${error.message}`
    });
  }
};

// Deletes a product permanently from the database by ID
// This allows administrators to remove discontinued or invalid product records
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid product ID format'
      });
    }

    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({
        message: 'Product not found'
      });
    }

    return res.status(200).json({
      message: 'Product deleted successfully',
      id: deletedProduct._id
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error deleting product: ${error.message}`
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getLowStockProducts,
  getProductById,
  updateProduct,
  deleteProduct
};
