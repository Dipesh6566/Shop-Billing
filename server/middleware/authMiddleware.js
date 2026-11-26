const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the incoming JWT token from the Authorization header
// This ensures that only authenticated requests with valid tokens can access protected routes
const protect = async (req, res, next) => {
  try {
    let token;

    // Check if the Authorization header exists and follows the Bearer pattern
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Return 401 if no token was provided in the header
    if (!token) {
      return res.status(401).json({
        message: 'Authorization denied: No token provided in Bearer format'
      });
    }

    // Verify token validity and expiration
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user from database using decoded ID and omit password
    const user = await User.findById(decoded.id).select('-password');

    // Return 401 if user no longer exists in database
    if (!user) {
      return res.status(401).json({
        message: 'Authorization denied: User belonging to this token no longer exists'
      });
    }

    // Attach user object to request so subsequent route handlers can access it
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: 'Authorization denied: Invalid or expired token'
    });
  }
};

// Restricts route access strictly to users having the 'admin' role
// This prevents unauthorized staff members or non-admins from sensitive operations
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  return res.status(403).json({
    message: 'Access denied: Admin role required'
  });
};

module.exports = {
  protect,
  adminOnly
};
