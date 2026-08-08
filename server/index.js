require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const connectDB = require('./config/db');
const socketService = require('./services/socketService');

// Route Imports
const telephonyRoutes = require('./routes/telephony');
const callsRoutes = require('./routes/calls');
const simulatorRoutes = require('./routes/simulator');
const CallSession = require('./models/CallSession');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize Database Connection
connectDB();

// Initialize Socket.io
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});
socketService.initSocket(io);

// API Routes
app.use('/api/telephony', telephonyRoutes);
app.use('/api', callsRoutes);
app.use('/api/simulator', simulatorRoutes);

// Server Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'AI Customer Support Telephony Backend',
    version: '1.0.0',
  });
});



const PORT = process.env.PORT || 5001;
server.listen(PORT, () => {
  console.log(`🚀 AI Customer Support Backend Server running on port ${PORT}`);
  console.log(`📡 Webhook Endpoint: http://localhost:${PORT}/api/telephony/incoming-call`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    const FALLBACK_PORT = 5002;
    server.listen(FALLBACK_PORT, () => {
      console.log(`🚀 Port ${PORT} in use. Server running on fallback port ${FALLBACK_PORT}`);
      console.log(`📡 Webhook Endpoint: http://localhost:${FALLBACK_PORT}/api/telephony/incoming-call`);
    });
  } else {
    console.error('Server error:', err);
  }
});

