const Bill = require('../models/Bill');
const Product = require('../models/Product');

// Aggregates high-level shop metrics: today's revenue, current month's revenue, and inventory stats
// Used by the admin dashboard cards to provide quick business insights at a glance
const getSummary = async (req, res) => {
  try {
    // Determine the beginning of today (00:00:00.000)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    // Determine the beginning of current month (1st day 00:00:00.000)
    const startOfMonth = new Date(startOfToday.getFullYear(), startOfToday.getMonth(), 1);

    // Sum totalAmount of bills created today using aggregation
    const todaySalesAgg = await Bill.aggregate([
      { $match: { createdAt: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const todaySales = Number((todaySalesAgg[0]?.total || 0).toFixed(2));

    // Sum totalAmount of bills created this month using aggregation
    const monthSalesAgg = await Bill.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const monthSales = Number((monthSalesAgg[0]?.total || 0).toFixed(2));

    // Count total bills, products, and low stock items
    const totalBills = await Bill.countDocuments();
    const totalProducts = await Product.countDocuments();
    const lowStockCount = await Product.countDocuments({
      $expr: { $lte: ['$stock', '$lowStockLimit'] }
    });

    return res.status(200).json({
      todaySales,
      monthSales,
      totalBills,
      totalProducts,
      lowStockCount
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error generating dashboard summary: ${error.message}`
    });
  }
};

// Aggregates sales revenue over the past 7 days grouped by calendar date
// Fills zero-sales days with total 0 so charts render continuous daily trends without gaps
const getSalesLast7Days = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    // Group bills by formatted YYYY-MM-DD date and sum totalAmount
    const salesAgg = await Bill.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo, $lte: today }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    // Map aggregated results by date string for O(1) lookup
    const salesMap = {};
    salesAgg.forEach((entry) => {
      salesMap[entry._id] = entry.total;
    });

    // Generate array of 7 consecutive days (oldest first) and fill in 0 for days without sales
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      result.push({
        date: dateStr,
        total: Number((salesMap[dateStr] || 0).toFixed(2))
      });
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      message: `Server error generating 7-day sales: ${error.message}`
    });
  }
};

// Calculates top 5 best-selling products by unwinding bill items, summing units sold and revenue
// Enables administrators to identify highest performing inventory items
const getTopProducts = async (req, res) => {
  try {
    const topProducts = await Bill.aggregate([
      // Unwind each bill's items array into individual item documents
      { $unwind: '$items' },
      // Group by product name to sum quantities and revenues
      {
        $group: {
          _id: '$items.name',
          name: { $first: '$items.name' },
          quantitySold: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.subtotal' }
        }
      },
      // Sort in descending order of total units sold
      { $sort: { quantitySold: -1 } },
      // Limit to top 5 products
      { $limit: 5 },
      // Format clean output fields
      {
        $project: {
          _id: 0,
          name: 1,
          quantitySold: 1,
          revenue: { $round: ['$revenue', 2] }
        }
      }
    ]);

    return res.status(200).json(topProducts);
  } catch (error) {
    return res.status(500).json({
      message: `Server error generating top products: ${error.message}`
    });
  }
};

module.exports = {
  getSummary,
  getSalesLast7Days,
  getTopProducts
};
