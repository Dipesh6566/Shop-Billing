const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const billRoutes = require('./routes/billRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Load environment variables from .env file into process.env
dotenv.config();

// Connect to MongoDB database
connectDB();

const app = express();

// Security Middleware: Set security-related HTTP response headers
app.use(helmet());

// Rate Limiter Middleware: Limit repeated requests to authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: 'Too many requests from this IP, please try again after 15 minutes'
  }
});

// Middleware: Enable Cross-Origin Resource Sharing so frontend or tools can make requests
app.use(cors());

// Middleware: Parse incoming JSON request bodies into req.body
app.use(express.json());

// Routes: Mount authentication (rate-limited), product, billing, and dashboard routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Fallback route for undefined endpoints to return clear 404 JSON response
app.use((req, res) => {
  res.status(404).json({
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found`
  });
});

const PORT = process.env.PORT || 5000;

// Starts the Express HTTP server on the configured port
// This begins listening for incoming client requests
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
