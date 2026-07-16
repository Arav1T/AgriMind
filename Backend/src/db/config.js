const mongoose = require('mongoose');

const connectDB = async () => {
    console.log("MONGO_DB =", process.env.MONGO_DB);
  try {
    await mongoose.connect(process.env.MONGO_DB);

    console.log('MongoDB Connected Successfully');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1); // Stop server if DB connection fails
  }
};

module.exports = connectDB;