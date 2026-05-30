const mongoose = require('mongoose');
const { readLocalDB, writeLocalDB } = require('../config/db');

// --- MongoDB Mongoose Schema Configuration ---
const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  stage: { 
    type: String, 
    enum: ['Todo', 'In Progress', 'Done'], 
    default: 'Todo' 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const MongoTaskModel = mongoose.models.Task || mongoose.model('Task', TaskSchema);

// --- Unified Repository Methods ---
const Task = {
  // Find multiple tasks matching a filter (e.g. by userId)
  find: async (filter = {}) => {
    if (global.dbMode === 'mongodb') {
      return await MongoTaskModel.find(filter).sort({ createdAt: -1 });
    } else {
      const db = readLocalDB();
      let results = [...db.tasks];
      
      if (filter.userId) {
        results = results.filter(t => t.userId === filter.userId);
      }
      
      // Sort by createdAt descending
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return results;
    }
  },

  // Find a single task by ID
  findById: async (id) => {
    if (global.dbMode === 'mongodb') {
      return await MongoTaskModel.findById(id);
    } else {
      const db = readLocalDB();
      const task = db.tasks.find(t => t._id === id);
      return task || null;
    }
  },

  // Create a new task
  create: async (taskData) => {
    if (global.dbMode === 'mongodb') {
      const newTask = new MongoTaskModel({
        title: taskData.title,
        description: taskData.description || '',
        stage: taskData.stage || 'Todo',
        userId: taskData.userId
      });
      return await newTask.save();
    } else {
      const db = readLocalDB();
      const now = new Date().toISOString();
      const newTask = {
        _id: 'task_' + Math.random().toString(36).substr(2, 9),
        title: taskData.title,
        description: taskData.description || '',
        stage: taskData.stage || 'Todo',
        userId: taskData.userId,
        createdAt: now,
        updatedAt: now
      };
      db.tasks.push(newTask);
      writeLocalDB(db);
      return newTask;
    }
  },

  // Find by ID and update task fields
  findByIdAndUpdate: async (id, updateFields) => {
    if (global.dbMode === 'mongodb') {
      // { new: true } returns the updated document
      return await MongoTaskModel.findByIdAndUpdate(
        id, 
        { ...updateFields, updatedAt: Date.now() }, 
        { new: true }
      );
    } else {
      const db = readLocalDB();
      const index = db.tasks.findIndex(t => t._id === id);
      if (index === -1) return null;

      const updatedTask = {
        ...db.tasks[index],
        ...updateFields,
        updatedAt: new Date().toISOString()
      };
      
      db.tasks[index] = updatedTask;
      writeLocalDB(db);
      return updatedTask;
    }
  },

  // Find by ID and delete
  findByIdAndDelete: async (id) => {
    if (global.dbMode === 'mongodb') {
      return await MongoTaskModel.findByIdAndDelete(id);
    } else {
      const db = readLocalDB();
      const index = db.tasks.findIndex(t => t._id === id);
      if (index === -1) return null;

      const deletedTask = db.tasks[index];
      db.tasks = db.tasks.filter(t => t._id !== id);
      writeLocalDB(db);
      return deletedTask;
    }
  }
};

module.exports = Task;
