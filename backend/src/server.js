const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const env = require('./config/env');
const { registerMultiplayerHandlers } = require('./sockets/handlers/multiplayerHandlers');

const server = http.createServer(app);

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
});

registerMultiplayerHandlers(io);

server.listen(env.PORT, () => {
  console.log(`Snake Evolution backend listening on http://localhost:${env.PORT}`);
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down backend server...`);
  io.close(() => {
    server.close(() => {
      process.exit(0);
    });
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
