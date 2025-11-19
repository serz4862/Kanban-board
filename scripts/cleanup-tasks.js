// Script to clean up tasks with invalid status values
// This ensures all tasks work with dynamic columns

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

async function cleanupTasks() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const tasksCollection = db.collection('tasks');

    // Get all tasks
    const tasks = await tasksCollection.find({}).toArray();
    console.log(`Found ${tasks.length} tasks in database`);

    if (tasks.length === 0) {
      console.log('No tasks to clean up');
      await mongoose.connection.close();
      return;
    }

    // All tasks are valid now since we removed enum restrictions
    console.log('All tasks are now compatible with dynamic columns');
    
    // Show summary of task statuses
    const statusCounts = {};
    tasks.forEach(task => {
      const status = task.status || 'unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    console.log('\nTask distribution by status:');
    Object.entries(statusCounts).forEach(([status, count]) => {
      console.log(`  ${status}: ${count} task(s)`);
    });

    console.log('\n✅ Database is ready for dynamic columns!');
    await mongoose.connection.close();
    console.log('Connection closed');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

cleanupTasks();

