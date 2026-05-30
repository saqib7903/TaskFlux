const mongoose = require('mongoose');
const { readLocalDB, writeLocalDB } = require('../config/db');

// --- MongoDB Mongoose Schema Configuration ---
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const MongoUserModel = mongoose.models.User || mongoose.model('User', UserSchema);

// --- Unified Repository Methods ---
const User = {
  // Find User by Email
  findByEmail: async (email) => {
    if (global.dbMode === 'mongodb') {
      return await MongoUserModel.findOne({ email });
    } else {
      const db = readLocalDB();
      const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
      return user || null;
    }
  },

  // Find User by ID
  findById: async (id) => {
    if (global.dbMode === 'mongodb') {
      return await MongoUserModel.findById(id);
    } else {
      const db = readLocalDB();
      const user = db.users.find(u => u._id === id);
      return user || null;
    }
  },

  // Create new User
  create: async (userData) => {
    if (global.dbMode === 'mongodb') {
      const newUser = new MongoUserModel(userData);
      return await newUser.save();
    } else {
      const db = readLocalDB();
      // Emulate Mongo _id and timestamps
      const newUser = {
        _id: 'user_' + Math.random().toString(36).substr(2, 9),
        name: userData.name,
        email: userData.email,
        password: userData.password,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);
      writeLocalDB(db);
      return newUser;
    }
  }
};

module.exports = User;
