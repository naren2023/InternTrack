const mongoose = require('mongoose');

const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('USERNAME:PASSWORD@CLUSTER_HOST')) {
    throw new Error(
      'MONGO_URI is missing or still contains placeholder values. Update server/.env with your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
