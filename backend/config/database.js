const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const options = {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      bufferCommands: false
    };

    // Set mongoose options
    mongoose.set('strictQuery', true);

    // Connect to MongoDB
    const conn = await mongoose.connect(process.env.MONGODB_URI, options);
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });

    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    
    // If MongoDB is not running locally, provide helpful instructions
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n📋 MongoDB Setup Instructions:');
      console.log('1. Install MongoDB Community Server from: https://www.mongodb.com/try/download/community');
      console.log('2. Start MongoDB service:');
      console.log('   - Windows: Run "mongod" in Command Prompt as Administrator');
      console.log('   - macOS: brew services start mongodb-community');
      console.log('   - Linux: sudo systemctl start mongod');
      console.log('3. Or use MongoDB Atlas (cloud): https://cloud.mongodb.com/');
      console.log('4. Update MONGODB_URI in .env file with your connection string\n');
    }
    
    throw error;
  }
};

// Graceful disconnection
const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  } catch (error) {
    console.error('Error closing MongoDB connection:', error);
  }
};

module.exports = { connectDB, disconnectDB };
