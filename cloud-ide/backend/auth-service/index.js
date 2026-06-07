const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

// Load .env from root or local
dotenv.config({ path: path.join(__dirname, '../../.env') });
dotenv.config(); 

const connectDB = require('../shared/db');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

app.use('/api/auth', authRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ error: 'Internal Server Error', details: err.message });
});

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cloud-ide';

// Initialize DB and then start app
connectDB(MONGODB_URI).then(() => {
  app.listen(PORT, () => {
    console.log(`Auth Service is now listening on port ${PORT}`);
  });
});
