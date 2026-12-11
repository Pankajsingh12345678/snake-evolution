-- Snake Evolution PostgreSQL Schema (Milestone D)

CREATE TABLE IF NOT EXISTS player_profiles (
  id UUID PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  level INTEGER NOT NULL DEFAULT 1,
  xp INTEGER NOT NULL DEFAULT 0,
  coins INTEGER NOT NULL DEFAULT 300 CHECK (coins >= 0),
  best_score INTEGER NOT NULL DEFAULT 0,
  total_games INTEGER NOT NULL DEFAULT 0,
  total_eliminations INTEGER NOT NULL DEFAULT 0,
  selected_skin_id VARCHAR(64) NOT NULL DEFAULT 'classic-red',
  selected_map_id VARCHAR(64) NOT NULL DEFAULT 'classic-purple',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skins (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS player_skins (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES player_profiles(id) ON DELETE CASCADE,
  skin_id VARCHAR(64) NOT NULL REFERENCES skins(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (player_id, skin_id)
);

CREATE TABLE IF NOT EXISTS maps (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS player_maps (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES player_profiles(id) ON DELETE CASCADE,
  map_id VARCHAR(64) NOT NULL REFERENCES maps(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (player_id, map_id)
);

CREATE TABLE IF NOT EXISTS coin_transactions (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES player_profiles(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  reason VARCHAR(80) NOT NULL,
  reference_id VARCHAR(120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_history (
  id BIGSERIAL PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES player_profiles(id) ON DELETE CASCADE,
  mode VARCHAR(32) NOT NULL DEFAULT 'arena',
  map_id VARCHAR(64) NOT NULL,
  skin_id VARCHAR(64) NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  eliminations INTEGER NOT NULL DEFAULT 0,
  coins_earned INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_player_skins_player ON player_skins(player_id);
CREATE INDEX IF NOT EXISTS idx_player_maps_player ON player_maps(player_id);
CREATE INDEX IF NOT EXISTS idx_coin_tx_player ON coin_transactions(player_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_match_history_player ON match_history(player_id, created_at DESC);
