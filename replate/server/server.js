const http = require('http');
const { Server } = require('socket.io');
const app        = require('./app');
const connectDB  = require('./config/db');

const PORT = process.env.PORT || 5000;

// ── Create HTTP server and attach Socket.IO ───────────────────────────────────
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// ── Socket.IO: each user joins their own room (userId) ────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  // Client sends their userId after connecting
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

// Make io accessible in controllers via req.app.get('io')
app.set('io', io);

// ── Start the server ──────────────────────────────────────────────────────────
const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`🚀 RePlate server running on port ${PORT} [${process.env.NODE_ENV}]`);
    console.log(`📡 API base: http://localhost:${PORT}/api`);
    console.log(`💚 Health:   http://localhost:${PORT}/api/health`);
  });
};

startServer();
