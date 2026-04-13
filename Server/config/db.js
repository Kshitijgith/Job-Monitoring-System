const mongoose = require("mongoose");
const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB...");
    const uri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
    if (!uri) throw new Error('MONGO_URI not set in environment');
    console.log('MONGO_URI=', uri.split('@')[0] + '@...');
    await mongoose.connect(uri);
    console.log("MongoDB Connected");
  } catch (err) {
    console.error('MongoDB connection error:', err.message || err);
  }
};

module.exports = connectDB;
