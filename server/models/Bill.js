const mongoose = require('mongoose');

// Schema for individual items within a bill
// Captures product details and prices at the moment of billing for immutable records
const billItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    subtotal: {
      type: Number,
      required: true
    }
  },
  { _id: false }
);

// Defines the Bill schema with auto-generated bill numbers, purchased items, total, and cashier reference
const billSchema = new mongoose.Schema(
  {
    billNumber: {
      type: String,
      required: true,
      unique: true
    },
    items: {
      type: [billItemSchema],
      required: true
    },
    totalAmount: {
      type: Number,
      required: true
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

module.exports = mongoose.model('Bill', billSchema);
