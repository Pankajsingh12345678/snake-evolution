const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const progressionRoutes = require('./routes/progressionRoutes');

const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'snake-evolution-backend',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/progression', progressionRoutes);

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: 'Route not found' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled backend error:', err);
  res.status(500).json({ ok: false, error: 'Internal server error' });
});

module.exports = app;
