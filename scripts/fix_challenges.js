const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elvaris';

async function fix() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // We can just use raw collection to update
    const db = mongoose.connection.db;
    const result = await db.collection('challenges').updateMany({}, { $set: { isActive: true, order: 0 } });
    
    console.log(`Updated ${result.modifiedCount} challenges to be active.`);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.disconnect();
  }
}

fix();
