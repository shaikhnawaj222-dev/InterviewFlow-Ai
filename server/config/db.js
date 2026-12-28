const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/interviewflow_ai';
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    console.warn('Retrying MongoDB connection in 10s...');
    setTimeout(() => {
      if (mongoose.connection.readyState === 0) connectDB();
    }, 10000);
    return false;
  }
}

module.exports = connectDB;
