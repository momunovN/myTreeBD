import express from 'express';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import treeRoutes from './routes/trees.js';
import userRoutes from './routes/users.js';




dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trees', treeRoutes);
app.use('/api/users', userRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'Family Tree API is running!' });
});


// Добавьте эти строки для работы с путями
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Добавьте этот маршрут ДО основных API маршрутов
app.get('/admin-reset', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-reset.html'));
});



// Debug route to check all trees endpoints
app.get('/api/debug/trees', async (req, res) => {
  try {
    const trees = await FamilyTree.find().populate('userId', 'email');
    res.json({
      message: 'Trees API is working',
      totalTrees: trees.length,
      trees: trees.map(t => ({
        id: t._id,
        name: t.treeName,
        userId: t.userId,
        nodes: t.nodes.length
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/family-tree';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});