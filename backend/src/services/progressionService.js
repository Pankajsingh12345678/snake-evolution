const { getPool } = require('../database/pool');

async function withTransaction(fn) {
  const pool = getPool();
  if (!pool) {
    const err = new Error('Database not configured');
    err.statusCode = 503;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function getPlayerProgression(playerId) {
  const pool = getPool();
  if (!pool) return null;

  const profileRes = await pool.query(
    'SELECT * FROM player_profiles WHERE id = $1',
    [playerId]
  );
  if (profileRes.rowCount === 0) return null;

  const skinsRes = await pool.query(
    'SELECT skin_id FROM player_skins WHERE player_id = $1',
    [playerId]
  );
  const mapsRes = await pool.query(
    'SELECT map_id FROM player_maps WHERE player_id = $1',
    [playerId]
  );

  return {
    profile: profileRes.rows[0],
    unlockedSkins: skinsRes.rows.map((r) => r.skin_id),
    unlockedMaps: mapsRes.rows.map((r) => r.map_id),
  };
}

async function purchaseSkin(playerId, skinId) {
  return withTransaction(async (client) => {
    const skinRes = await client.query('SELECT id, price FROM skins WHERE id = $1', [skinId]);
    if (skinRes.rowCount === 0) {
      const err = new Error('Skin not found');
      err.statusCode = 404;
      throw err;
    }
    const skin = skinRes.rows[0];

    const existing = await client.query(
      'SELECT 1 FROM player_skins WHERE player_id = $1 AND skin_id = $2',
      [playerId, skinId]
    );
    if (existing.rowCount > 0) {
      const err = new Error('Skin already unlocked');
      err.statusCode = 409;
      throw err;
    }

    const profileRes = await client.query(
      'SELECT coins FROM player_profiles WHERE id = $1 FOR UPDATE',
      [playerId]
    );
    if (profileRes.rowCount === 0) {
      const err = new Error('Player not found');
      err.statusCode = 404;
      throw err;
    }

    const coins = profileRes.rows[0].coins;
    if (coins < skin.price) {
      const err = new Error('Insufficient coins');
      err.statusCode = 400;
      throw err;
    }

    await client.query(
      'UPDATE player_profiles SET coins = coins - $1, selected_skin_id = $2, updated_at = NOW() WHERE id = $3',
      [skin.price, skinId, playerId]
    );
    await client.query(
      'INSERT INTO player_skins (player_id, skin_id) VALUES ($1, $2)',
      [playerId, skinId]
    );
    await client.query(
      'INSERT INTO coin_transactions (player_id, amount, reason, reference_id) VALUES ($1, $2, $3, $4)',
      [playerId, -skin.price, 'skin_purchase', skinId]
    );

    return { ok: true, skinId, coinsRemaining: coins - skin.price };
  });
}

async function purchaseMap(playerId, mapId) {
  return withTransaction(async (client) => {
    const mapRes = await client.query('SELECT id, price FROM maps WHERE id = $1', [mapId]);
    if (mapRes.rowCount === 0) {
      const err = new Error('Map not found');
      err.statusCode = 404;
      throw err;
    }
    const map = mapRes.rows[0];

    const existing = await client.query(
      'SELECT 1 FROM player_maps WHERE player_id = $1 AND map_id = $2',
      [playerId, mapId]
    );
    if (existing.rowCount > 0) {
      const err = new Error('Map already unlocked');
      err.statusCode = 409;
      throw err;
    }

    const profileRes = await client.query(
      'SELECT coins FROM player_profiles WHERE id = $1 FOR UPDATE',
      [playerId]
    );
    if (profileRes.rowCount === 0) {
      const err = new Error('Player not found');
      err.statusCode = 404;
      throw err;
    }

    const coins = profileRes.rows[0].coins;
    if (coins < map.price) {
      const err = new Error('Insufficient coins');
      err.statusCode = 400;
      throw err;
    }

    await client.query(
      'UPDATE player_profiles SET coins = coins - $1, selected_map_id = $2, updated_at = NOW() WHERE id = $3',
      [map.price, mapId, playerId]
    );
    await client.query(
      'INSERT INTO player_maps (player_id, map_id) VALUES ($1, $2)',
      [playerId, mapId]
    );
    await client.query(
      'INSERT INTO coin_transactions (player_id, amount, reason, reference_id) VALUES ($1, $2, $3, $4)',
      [playerId, -map.price, 'map_purchase', mapId]
    );

    return { ok: true, mapId, coinsRemaining: coins - map.price };
  });
}

async function recordMatchResult({ playerId, mode, mapId, skinId, score, eliminations }) {
  // Server-authoritative reward calculation
  const coinsEarned = Math.max(5, Math.min(500, Math.floor(score / 15) + eliminations * 10));

  return withTransaction(async (client) => {
    await client.query(
      `UPDATE player_profiles
       SET coins = coins + $1,
           best_score = GREATEST(best_score, $2),
           total_games = total_games + 1,
           total_eliminations = total_eliminations + $3,
           updated_at = NOW()
       WHERE id = $4`,
      [coinsEarned, score, eliminations, playerId]
    );

    await client.query(
      `INSERT INTO match_history (player_id, mode, map_id, skin_id, score, eliminations, coins_earned)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [playerId, mode, mapId, skinId, score, eliminations, coinsEarned]
    );

    await client.query(
      'INSERT INTO coin_transactions (player_id, amount, reason, reference_id) VALUES ($1, $2, $3, $4)',
      [playerId, coinsEarned, 'match_reward', mode]
    );

    return { ok: true, coinsEarned };
  });
}

module.exports = {
  getPlayerProgression,
  purchaseSkin,
  purchaseMap,
  recordMatchResult,
};
