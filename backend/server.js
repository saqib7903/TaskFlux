const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// Load environment variables
dotenv.config({ path: require('path').join(__dirname, '.env') });

// Initialize Database connection (handles Mongo with transparent JSON fallback)
connectDB();

const app = express();

// Configure CORS to allow the frontend client (running on Vite port 5173 by default)
app.use(cors({
  origin: '*', // For development, allow all origins
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Standard base route for API check
app.get('/', (req, res) => {
  res.json({ 
    status: 'online', 
    message: 'Task Manager API is fully operational',
    databaseMode: global.dbMode 
  });
});

// Bind API route structures
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Catch-all handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`===========================================================`);
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  console.log(`📁 Database Mode: ${global.dbMode.toUpperCase()}`);
  console.log(`🔒 Secure API endpoints bound to /api/auth and /api/tasks`);
  console.log(`===========================================================`);
});
// Trigger nodemon reload for new credentials 2
