const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const env = require('./config/env');

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

io.on('connection', (socket) => {
  socket.on('ping_check', (callback) => {
    if (typeof callback === 'function') {
      callback({ ok: true, serverTime: Date.now() });
    }
  });
});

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
