const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generates a signed JSON Web Token containing the user's id and role
// This token is used by clients to authenticate subsequent requests for 1 day
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: '1d'
  });
};

// Registers a new user, hashes their password, and assigns role ('admin' for first user, 'staff' for others)
// This creates the user account securely while bootstrapping the initial system administrator
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate that all required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please provide name, email, and password'
      });
    }

    // Check if the user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: 'A user with this email already exists'
      });
    }

    // Check existing user count to make the very first registered user "admin"
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? 'admin' : 'staff';

    // Hash the password with bcryptjs before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create and save new user record
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    return res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        createdAt: newUser.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error during registration: ${error.message}`
    });
  }
};

// Authenticates user credentials and returns a JWT token with user details
// This allows valid users to log in securely without exposing their password
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate request body
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Compare provided password with hashed password in database
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Generate JWT token containing id and role
    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({
      message: `Server error during login: ${error.message}`
    });
  }
};

// Returns profile information of the currently authenticated user
// This serves as a test route to verify token authentication and read logged-in user data
const getMe = async (req, res) => {
  return res.status(200).json({
    message: 'Profile retrieved successfully',
    user: req.user
  });
};

// Provides an admin-only test route response confirming admin privileges
// This serves to verify role-based authorization for administrative access
const adminTest = async (req, res) => {
  return res.status(200).json({
    message: 'Admin access granted. You are authorized to view this admin route.',
    user: req.user
  });
};

module.exports = {
  register,
  login,
  getMe,
  adminTest
};
