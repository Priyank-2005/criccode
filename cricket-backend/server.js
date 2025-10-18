// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

// --- Import Routes ---
const tournamentRoutes = require('./src/routes/tournamentRoutes');
const teamRoutes = require('./src/routes/teamRoutes');
const playerRoutes = require('./src/routes/playerRoutes');
const matchRoutes = require('./src/routes/matchRoutes');

const app = express();
const server = http.createServer(app);

// --- MongoDB Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.log('MongoDB connection error:', err));

// --- Socket.IO Setup (Real-time) ---
const io = new Server(server, {
  cors: { 
    // Allow connection from your frontend running on localhost:3000
    origin: ["http://localhost:3000"], 
    methods: ["GET", "POST"]
  }
});

// Make io accessible in Express routes (needed for matchRoutes.js to emit updates)
app.set('io', io);

// --- Middleware ---
// Configure CORS to allow your Next.js app to talk to the API
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json()); // Body parser for JSON payloads

// --- Routes ---
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/matches', matchRoutes);

// --- Socket.IO Connection Handler ---
io.on('connection', (socket) => {
  console.log('A user connected for live updates:', socket.id);

  // Example: Listen for requests from an admin interface to start/stop match
  socket.on('start_match', (matchId) => {
    console.log(`Match ${matchId} requested to start.`);
    // You could add logic here to officially change the status in the DB
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
