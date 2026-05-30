const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Global database mode variable: 'mongodb' or 'json'
global.dbMode = 'json';

// Local JSON DB File Path
const DB_DIR = path.join(__dirname, '../database');
const DB_FILE = path.join(DB_DIR, 'local_db.json');

// Initialize Local JSON Database file structure if not exists
const initLocalDB = () => {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], tasks: [] }, null, 2));
  }
  console.log(`[Database] Local JSON database initialized at: ${DB_FILE}`);
};

const connectDB = async () => {
  initLocalDB(); // Ensure local DB is ready as a backup or primary

  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    console.log('[Database] MONGODB_URI not specified. Using Local JSON Database mode.');
    global.dbMode = 'json';
    return;
  }

  try {
    console.log(`[Database] Attempting connection to MongoDB: ${mongoURI}...`);
    // Connect with a 3-second timeout so it doesn't hang indefinitely on failure
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000,
    });
    global.dbMode = 'mongodb';
    console.log('[Database] MongoDB connected successfully!');
  } catch (error) {
    console.warn(`[Database] Failed to connect to MongoDB (Error: ${error.message}).`);
    console.warn('[Database] >>> CRITICAL FALLBACK ACTIVATED: Operating in robust Local JSON Database mode. <<<');
    global.dbMode = 'json';
  }
};

// Local JSON Database CRUD Helper Functions
const readLocalDB = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('[Database Error] Failed to read local database:', err);
    return { users: [], tasks: [] };
  }
};

const writeLocalDB = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('[Database Error] Failed to write to local database:', err);
  }
};

module.exports = {
  connectDB,
  readLocalDB,
  writeLocalDB
};
