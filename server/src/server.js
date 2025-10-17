import express from 'express';
import http from 'http';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Server as SocketIOServer } from 'socket.io';

import donationsRouter from './routes/donations.js';

dotenv.config();

const app = express();
app.use(cors({ origin: '*'}));
app.use(express.json());

const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*'}
});

io.on('connection', (socket) => {
  // Future: join rooms by area if needed
  socket.on('disconnect', () => {});
});

app.set('io', io);

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodshare';
const PORT = process.env.PORT || 4000;

// Routes
app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'food-donation-server' });
});
app.use('/api', donationsRouter);

async function start() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('Connected to MongoDB');

    server.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err?.message || err);
    process.exit(1);
  }
}

start();
