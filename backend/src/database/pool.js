const { Pool } = require('pg');
const env = require('../config/env');

let pool = null;

function getPool() {
  if (!env.DATABASE_URL) {
    return null;
  }
  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return pool;
}

module.exports = { getPool };
