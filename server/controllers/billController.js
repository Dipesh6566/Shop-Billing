const mongoose = require('mongoose');
const Bill = require('../models/Bill');
const Product = require('../models/Product');

// Creates a new billing transaction, checks stock availability, deducts inventory, and records the bill
// Limitation: this version does not use database transactions, so a crash between step 5 and 6 could reduce stock without saving the bill.
const createBill = async (req, res) => {
  try {
    const { items } = req.body;

    // Step 1: Validate that items is a non-empty array and every quantity is a positive integer.
    // Also reject duplicate productIds with a clear message to prevent corrupted totals.
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Please provide items as a non-empty array'
      });
    }

    const seenProductIds = new Set();
    for (const item of items) {
      if (!item.productId || !mongoose.Types.ObjectId.isValid(item.productId)) {
        return res.status(400).json({
          message: `Invalid product ID format: ${item.productId}`
        });
      }

      if (seenProductIds.has(item.productId)) {
        return res.status(400).json({
          message: `Duplicate product ID found in items: ${item.productId}. Combine quantities instead.`
        });
      }
      seenProductIds.add(item.productId);

      if (
        !item.quantity ||
        typeof item.quantity !== 'number' ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        return res.status(400).json({
          message: `Quantity for product ID ${item.productId} must be a positive integer`
        });
      }
    }

    // Step 2: Fetch all the products from the database in one query.
    // Single-query fetching reduces database roundtrips and optimizes performance.
    const productIds = items.map((item) => item.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });

    // Build a quick lookup map of products by their string ID
    const productMap = new Map();
    dbProducts.forEach((p) => {
      productMap.set(p._id.toString(), p);
    });

    // Step 3: For every item, check the product exists and that stock >= quantity.
    // If ANY item fails, return 400 with a message naming the product and the available stock, and change NOTHING.
    for (const item of items) {
      const product = productMap.get(item.productId);

      if (!product) {
        return res.status(400).json({
          message: `Product with ID ${item.productId} was not found in database`
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product "${product.name}". Available stock: ${product.stock}, requested: ${item.quantity}`
        });
      }
    }

    // Step 4: Build the bill items using the product's CURRENT name and price from the database.
    // Never trust prices sent by the client. Calculate subtotal and overall totalAmount.
    let totalAmount = 0;
    const billItems = items.map((item) => {
      const product = productMap.get(item.productId);
      const subtotal = Number((product.price * item.quantity).toFixed(2));
      totalAmount += subtotal;

      return {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        subtotal
      };
    });

    totalAmount = Number(totalAmount.toFixed(2));

    // Step 5: Only after all checks pass, reduce the stock of every product using Product.bulkWrite with $inc: { stock: -quantity }.
    // This updates the stock levels of all billed products in one database execution.
    const bulkStockOperations = items.map((item) => ({
      updateOne: {
        filter: { _id: item.productId },
        update: { $inc: { stock: -item.quantity } }
      }
    }));
    await Product.bulkWrite(bulkStockOperations);

    // Step 6: Save the bill and return it.
    // Generates a zero-padded sequential bill number (e.g., BILL-0001) based on existing bill count.
    const billCount = await Bill.countDocuments();
    const billNumber = `BILL-${String(billCount + 1).padStart(4, '0')}`;

    const newBill = await Bill.create({
      billNumber,
      items: billItems,
      totalAmount,
      createdBy: req.user._id
    });

    return res.status(201).json({
      message: 'Bill created successfully',
      bill: newBill
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error creating bill: ${error.message}`
    });
  }
};

// Retrieves a paginated list of bills (Admins see all bills; Staff see only their own)
// This enforces privacy and role-based data isolation on billing histories
const getBills = async (req, res) => {
  try {
    // Admin sees all bills; staff sees only the bills they created
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    const totalBills = await Bill.countDocuments(filter);
    const totalPages = Math.ceil(totalBills / limit) || 1;

    const bills = await Bill.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email role');

    return res.status(200).json({
      bills,
      page,
      totalPages,
      totalBills
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error fetching bills: ${error.message}`
    });
  }
};

// Retrieves a single bill by ID with authorization checks (Admin sees any; Staff sees only their own)
// Ensures staff members cannot inspect financial records created by colleagues
const getBillById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: 'Invalid bill ID format'
      });
    }

    const bill = await Bill.findById(id).populate('createdBy', 'name email role');

    if (!bill) {
      return res.status(404).json({
        message: 'Bill not found'
      });
    }

    // Admin can see any bill; staff only their own
    if (
      req.user.role !== 'admin' &&
      bill.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Access denied: You can only view your own bills'
      });
    }

    return res.status(200).json({
      bill
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error fetching bill: ${error.message}`
    });
  }
};

module.exports = {
  createBill,
  getBills,
  getBillById
};
