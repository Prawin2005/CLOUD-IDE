const mongoose = require('mongoose');

/**
 * Shared database connection utility
 * @param {string} uri - The MongoDB connection URI
 */
const connectDB = async (uri) => {
  try {
    console.log(`Connecting to MongoDB at: ${uri}`);
    await mongoose.connect(uri, {
      // Modern mongoose options are mostly default, but keeping these if specific versions require them
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    });
    console.log('Successfully connected to MongoDB');
  } catch (err) {
    console.error('CRITICAL: MongoDB connection failed!');
    console.error(err.message);
    process.exit(1); // Exit if DB connection fails - microservice should not run without DB
  }
};

module.exports = connectDB;
