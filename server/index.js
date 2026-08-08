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
connectDB().then(() => {
  seedInitialDemoData();
});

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

/**
 * Seed initial sample calls if DB is empty for demo visual presentation
 */
async function seedInitialDemoData() {
  try {
    const count = await CallSession.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding sample initial call sessions for dashboard demo presentation...');
      await CallSession.create([
        {
          callSid: 'demo-call-101',
          callerNumber: '+91 98250 12345 (Surat)',
          provider: 'twilio',
          status: 'completed',
          startTime: new Date(Date.now() - 3600000),
          endTime: new Date(Date.now() - 3540000),
          duration: 60,
          sentiment: 'positive',
          topicSummary: 'Customer inquired about Surat branch opening hours and warranty claim process.',
          transcript: [
            { role: 'assistant', text: 'Namaste! Welcome to Reliable Solution Customer Support. How may I help you today?', timestamp: new Date(Date.now() - 3600000) },
            { role: 'user', text: 'Hi Aditi, what are your Surat shop timings for warranty claims?', timestamp: new Date(Date.now() - 3580000) },
            { role: 'assistant', text: 'Our main Surat support center operates Monday through Saturday from 9:00 AM to 7:00 PM IST. You can bring your tax invoice for instant warranty service.', timestamp: new Date(Date.now() - 3560000) },
            { role: 'user', text: 'Thank you so much! That was really helpful.', timestamp: new Date(Date.now() - 3545000) },
            { role: 'assistant', text: 'You are welcome! Have a wonderful day.', timestamp: new Date(Date.now() - 3540000) },
          ],
        },
        {
          callSid: 'demo-call-102',
          callerNumber: '+91 99099 87654 (Ahmedabad)',
          provider: 'twilio',
          status: 'completed',
          startTime: new Date(Date.now() - 7200000),
          endTime: new Date(Date.now() - 7110000),
          duration: 90,
          sentiment: 'neutral',
          topicSummary: 'Caller checked status of order #48291.',
          transcript: [
            { role: 'assistant', text: 'Namaste! Welcome to Reliable Solution Customer Support. How may I help you today?', timestamp: new Date(Date.now() - 7200000) },
            { role: 'user', text: 'I want to track order number 48291.', timestamp: new Date(Date.now() - 7180000) },
            { role: 'assistant', text: 'Your order #48291 has been dispatched via BlueDart express courier and is scheduled for delivery by tomorrow afternoon.', timestamp: new Date(Date.now() - 7150000) },
            { role: 'user', text: 'Okay, thanks for the update.', timestamp: new Date(Date.now() - 7120000) },
            { role: 'assistant', text: 'My pleasure! Let us know if you need anything else.', timestamp: new Date(Date.now() - 7110000) },
          ],
        },
      ]);
      console.log('✅ Demo calls seeded successfully.');
    }
  } catch (err) {
    console.error('Error seeding initial demo data:', err.message);
  }
}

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

