import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

let client = null;
let db = null;

/**
 * Get MongoDB database instance
 * Connects to Atlas if not already connected
 */
export async function getDatabase() {
  if (db) return db;

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  try {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    db = client.db();

    console.log('✓ Connected to MongoDB Atlas');
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw new Error(
      `Failed to connect to MongoDB: ${error.message}\n` +
      '💡 Check your MONGODB_URI in .env and ensure your IP is whitelisted in MongoDB Atlas'
    );
  }
}

/**
 * Close MongoDB connection
 */
export async function closeConnection() {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
