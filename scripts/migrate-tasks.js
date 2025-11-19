// Migration script to add priority field to existing tasks
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kanban-board';

async function migrateTasks() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const db = mongoose.connection.db;
    const tasksCollection = db.collection('tasks');

    // Update all tasks without priority field or with invalid priority
    const validPriorities = ['low', 'medium', 'high', 'urgent'];
    
    const result1 = await tasksCollection.updateMany(
      { priority: { $exists: false } },
      { $set: { priority: 'medium', tags: [] } }
    );
    
    const result2 = await tasksCollection.updateMany(
      { priority: { $nin: validPriorities } },
      { $set: { priority: 'medium' } }
    );

    console.log(`✅ Migration complete!`);
    console.log(`   - Added priority to ${result1.modifiedCount} tasks without priority`);
    console.log(`   - Fixed ${result2.modifiedCount} tasks with invalid priority`);
    console.log(`   - Total updated: ${result1.modifiedCount + result2.modifiedCount} tasks`);
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrateTasks();

