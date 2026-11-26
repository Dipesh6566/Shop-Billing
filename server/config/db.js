const mongoose = require('mongoose');

// Connects to MongoDB database using the connection string from environment variables
// This ensures our application can store and query user data persistently
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1); // Exit process with failure code if connection fails
  }
};

module.exports = connectDB;
