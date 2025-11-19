// Script to initialize the database with default columns
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Read MONGODB_URI from .env.local if it exists
let MONGODB_URI = 'mongodb://localhost:27017/kanban-board';
try {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    const match = envContent.match(/MONGODB_URI=(.+)/);
    if (match) {
      MONGODB_URI = match[1].trim();
    }
  }
} catch (error) {
  console.log('Using default MongoDB URI');
}

async function initDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    
    // Clear existing columns
    console.log('\n1. Clearing all columns...');
    await db.collection('columns').deleteMany({});
    console.log('   ✓ All columns cleared');

    // Clear tasks
    console.log('\n2. Clearing all tasks...');
    await db.collection('tasks').deleteMany({});
    console.log('   ✓ All tasks cleared');

    console.log('\n✅ Database reset successfully!');
    console.log('\nYou now have:');
    console.log('  - Empty database (no columns, no tasks)');
    console.log('  - Open http://localhost:3000 to create your first column');
    console.log('  - All data will be stored in MongoDB');
    
    await mongoose.connection.close();
    console.log('\nConnection closed');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

initDatabase();

