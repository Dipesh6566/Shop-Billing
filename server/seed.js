const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Bill = require('./models/Bill');
const User = require('./models/User');

// Load environment variables to read MONGO_URI
dotenv.config();

// Seeds demo products across 4 categories and historical bills spread across the last 10 days
// Populates mock store inventory and realistic sales records for testing charts and dashboards
const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/shop_billing';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for seeding...');

    // Requirement: Check for at least one existing user
    const existingUser = await User.findOne();
    if (!existingUser) {
      console.error(
        '\n[ERROR] No existing user found in the database!\n' +
        'Please register an admin user first via the application (http://localhost:3000/register)\n' +
        'or by sending POST http://localhost:5000/api/auth/register, then rerun this script.\n'
      );
      process.exit(1);
    }

    console.log(`Using existing user "${existingUser.name}" (${existingUser.role}) as creator.`);

    // Clear existing products and bills (preserving users)
    await Product.deleteMany({});
    await Bill.deleteMany({});
    console.log('Cleared existing products and bills.');

    // 15 realistic products across 4 categories (some with low stock)
    const productTemplates = [
      // Category 1: Stationery
      { name: 'Ballpoint Pen Set (10pk)', category: 'Stationery', price: 120, stock: 45, lowStockLimit: 10 },
      { name: 'Spiral Notebook A5', category: 'Stationery', price: 65, stock: 3, lowStockLimit: 5 }, // Low stock
      { name: 'Permanent Marker Black', category: 'Stationery', price: 35, stock: 2, lowStockLimit: 5 }, // Low stock
      { name: 'Stapler & Pins Pack', category: 'Stationery', price: 180, stock: 12, lowStockLimit: 4 },

      // Category 2: Electronics
      { name: 'Wireless Optical Mouse', category: 'Electronics', price: 499, stock: 20, lowStockLimit: 5 },
      { name: 'USB-C Fast Charging Cable', category: 'Electronics', price: 299, stock: 15, lowStockLimit: 5 },
      { name: 'Bluetooth Mechanical Keyboard', category: 'Electronics', price: 1899, stock: 4, lowStockLimit: 5 }, // Low stock
      { name: 'HD Webcam 1080p', category: 'Electronics', price: 1450, stock: 8, lowStockLimit: 3 },

      // Category 3: Groceries
      { name: 'Organic Basmati Rice 1kg', category: 'Groceries', price: 140, stock: 30, lowStockLimit: 8 },
      { name: 'Whole Wheat Flour 5kg', category: 'Groceries', price: 260, stock: 18, lowStockLimit: 5 },
      { name: 'Refined Sunflower Oil 1L', category: 'Groceries', price: 155, stock: 1, lowStockLimit: 5 }, // Low stock
      { name: 'Himalayan Pink Salt 500g', category: 'Groceries', price: 75, stock: 25, lowStockLimit: 10 },

      // Category 4: Beverages
      { name: 'Green Tea Bags (25pcs)', category: 'Beverages', price: 190, stock: 22, lowStockLimit: 5 },
      { name: 'Roasted Coffee Powder 250g', category: 'Beverages', price: 340, stock: 3, lowStockLimit: 5 }, // Low stock
      { name: 'Dark Drinking Chocolate 200g', category: 'Beverages', price: 220, stock: 14, lowStockLimit: 4 }
    ];

    const productsToInsert = productTemplates.map((p) => ({
      ...p,
      createdBy: existingUser._id
    }));

    const insertedProducts = await Product.insertMany(productsToInsert);
    console.log(`Inserted ${insertedProducts.length} demo products.`);

    // Generate ~25 bills distributed over the last 10 days
    const bills = [];
    const now = new Date();

    for (let i = 1; i <= 25; i++) {
      // Pick random number of days ago between 0 (today) and 9 days ago
      const daysAgo = Math.floor(Math.random() * 10);
      const billDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      billDate.setHours(
        Math.floor(Math.random() * 12) + 9, // Between 9am and 9pm
        Math.floor(Math.random() * 60),
        Math.floor(Math.random() * 60)
      );

      // Select 1 to 3 random distinct products
      const numItems = Math.floor(Math.random() * 3) + 1;
      const shuffled = [...insertedProducts].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, numItems);

      let totalAmount = 0;
      const items = selected.map((prod) => {
        const quantity = Math.floor(Math.random() * 3) + 1;
        const subtotal = Number((prod.price * quantity).toFixed(2));
        totalAmount += subtotal;

        return {
          product: prod._id,
          name: prod.name,
          price: prod.price,
          quantity,
          subtotal
        };
      });

      totalAmount = Number(totalAmount.toFixed(2));
      const billNumber = `BILL-${String(i).padStart(4, '0')}`;

      bills.push({
        billNumber,
        items,
        totalAmount,
        createdBy: existingUser._id,
        createdAt: billDate,
        updatedAt: billDate
      });
    }

    await Bill.insertMany(bills);
    console.log(`Inserted ${bills.length} demo bills spread over the last 10 days.`);

    console.log('\nSeed completed successfully!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error during database seed:', error.message);
    process.exit(1);
  }
};

// Execute seeding process
seedDatabase();
