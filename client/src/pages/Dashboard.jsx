import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import api from '../api/axios';

// Formats numeric currency values into standard Indian Rupee notation (e.g., ₹1,25,000.00)
// Ensures consistent financial presentation across summary cards and tooltips
const formatCurrency = (val) => {
  return '₹' + Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

// Admin Sales Dashboard page displaying real-time metrics, trend charts, and low stock warnings
// Fetches summary statistics, 7-day sales aggregations, top products, and low stock inventory
const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [sales7Days, setSales7Days] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Loads all dashboard datasets concurrently from backend aggregation endpoints
  const loadDashboardData = async () => {
    setLoading(true);
    setError('');

    try {
      const [summaryRes, salesRes, topProdRes, lowStockRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/sales-last-7-days'),
        api.get('/dashboard/top-products'),
        api.get('/products/low-stock')
      ]);

      setSummary(summaryRes.data);
      setSales7Days(salesRes.data);
      setTopProducts(topProdRes.data);
      setLowStockProducts(lowStockRes.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">Loading sales dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-banner">{error}</div>
        <button onClick={loadDashboardData} className="btn-primary btn-sm">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="page-container dashboard-page">
      <div className="page-header">
        <div>
          <h2>Sales & Inventory Dashboard</h2>
          <p className="page-subtitle">Real-time shop performance and inventory alerts</p>
        </div>
        <button onClick={loadDashboardData} className="btn-outline btn-sm">
          Refresh Data
        </button>
      </div>

      {/* Top Row: 5 Key Performance Cards */}
      <div className="summary-cards-grid">
        <div className="stat-card">
          <span className="stat-title">Today's Sales</span>
          <span className="stat-value text-success">
            {formatCurrency(summary?.todaySales)}
          </span>
          <span className="stat-sub">From 00:00 today</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">This Month</span>
          <span className="stat-value text-primary">
            {formatCurrency(summary?.monthSales)}
          </span>
          <span className="stat-sub">Current calendar month</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Total Bills</span>
          <span className="stat-value">{summary?.totalBills}</span>
          <span className="stat-sub">Lifetime generated</span>
        </div>

        <div className="stat-card">
          <span className="stat-title">Total Products</span>
          <span className="stat-value">{summary?.totalProducts}</span>
          <span className="stat-sub">Active catalog items</span>
        </div>

        <div
          className={`stat-card ${
            (summary?.lowStockCount || 0) > 0 ? 'stat-card-danger' : ''
          }`}
        >
          <span className="stat-title">Low Stock Items</span>
          <span
            className={`stat-value ${
              (summary?.lowStockCount || 0) > 0 ? 'text-danger' : ''
            }`}
          >
            {summary?.lowStockCount}
          </span>
          <span className="stat-sub">
            {(summary?.lowStockCount || 0) > 0
              ? 'Attention required!'
              : 'Inventory healthy'}
          </span>
        </div>
      </div>

      {/* Middle Row: Two Analytics Charts */}
      <div className="dashboard-charts-grid">
        {/* Sales of the Last 7 Days Line Chart */}
        <div className="chart-panel">
          <div className="chart-panel-header">
            <h3>Sales Last 7 Days</h3>
            <span className="text-muted small">Daily revenue trends</span>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={sales7Days} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis
                  stroke="#64748b"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(val), 'Sales']}
                  labelFormatter={(label) => `Date: ${label}`}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#2563eb' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 5 Products by Quantity Sold Bar Chart */}
        <div className="chart-panel">
          <div className="chart-panel-header">
            <h3>Top 5 Products Sold</h3>
            <span className="text-muted small">By units sold</span>
          </div>
          <div className="chart-wrapper">
            {topProducts.length === 0 ? (
              <div className="empty-chart-notice">No sales data recorded yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={topProducts} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    formatter={(val, name, item) => [
                      `${val} units (${formatCurrency(item.payload.revenue)})`,
                      'Quantity Sold'
                    ]}
                    contentStyle={{ backgroundColor: '#ffffff', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  />
                  <Bar dataKey="quantitySold" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Section: Low Stock Inventory Alert Table */}
      <div className="low-stock-panel">
        <div className="chart-panel-header">
          <h3>Low Stock Items Warning</h3>
          <span className="text-muted small">
            Products with current stock &le; threshold limit
          </span>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="empty-container">No low stock items right now. All inventory is sufficient.</div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Current Stock</th>
                  <th>Low Stock Limit</th>
                  <th>Unit Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((item) => (
                  <tr key={item._id} className="row-low-stock">
                    <td>
                      <strong>{item.name}</strong>
                    </td>
                    <td>{item.category}</td>
                    <td>
                      <span className="text-danger fw-bold">{item.stock}</span>
                    </td>
                    <td>{item.lowStockLimit}</td>
                    <td>{formatCurrency(item.price)}</td>
                    <td>
                      <span className="badge-warning">Restock Needed</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
