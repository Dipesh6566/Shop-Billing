const mongoose = require('mongoose');

// Defines the Product schema with fields for shop inventory, stock tracking, and creator reference
// Includes automatic timestamps (createdAt, updatedAt) for record auditing
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be 0 or greater']
    },
    stock: {
      type: Number,
      required: [true, 'Stock is required'],
      min: [0, 'Stock must be 0 or greater'],
      default: 0
    },
    lowStockLimit: {
      type: Number,
      default: 5,
      min: [0, 'Low stock limit must be 0 or greater']
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Product', productSchema);
