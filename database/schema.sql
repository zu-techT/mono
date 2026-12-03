-- Monopoly Deluxe 3D — PostgreSQL Production Schema (Railway / Cloud SQL)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  firebase_uid VARCHAR(128) UNIQUE,
  username VARCHAR(64) NOT NULL,
  avatar_id VARCHAR(32) NOT NULL DEFAULT 'sma',
  level INTEGER NOT NULL DEFAULT 24,
  xp INTEGER NOT NULL DEFAULT 12450,
  coins BIGINT NOT NULL DEFAULT 1250000,
  gems INTEGER NOT NULL DEFAULT 3480,
  tickets INTEGER NOT NULL DEFAULT 30,
  matches_played INTEGER NOT NULL DEFAULT 245,
  matches_won INTEGER NOT NULL DEFAULT 167,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS game_rooms (
  room_code VARCHAR(32) PRIMARY KEY,
  status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
  current_turn_index INTEGER NOT NULL DEFAULT 0,
  single_die_value INTEGER NOT NULL DEFAULT 6,
  starting_cash INTEGER NOT NULL DEFAULT 2500,
  go_salary INTEGER NOT NULL DEFAULT 200,
  tax_amount INTEGER NOT NULL DEFAULT 200,
  max_houses INTEGER NOT NULL DEFAULT 4,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS match_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_code VARCHAR(32) NOT NULL REFERENCES game_rooms(room_code) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  seat_index INTEGER NOT NULL,
  player_name VARCHAR(64) NOT NULL,
  pawn_color VARCHAR(16) NOT NULL,
  board_position INTEGER NOT NULL DEFAULT 0,
  cash_balance INTEGER NOT NULL DEFAULT 2500,
  net_worth INTEGER NOT NULL DEFAULT 2500,
  in_jail BOOLEAN NOT NULL DEFAULT FALSE,
  is_bot BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(room_code, seat_index)
);

CREATE TABLE IF NOT EXISTS board_property_states (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  room_code VARCHAR(32) NOT NULL REFERENCES game_rooms(room_code) ON DELETE CASCADE,
  tile_id INTEGER NOT NULL,
  owner_seat_index INTEGER,
  houses INTEGER NOT NULL DEFAULT 0,
  is_mortgaged BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(room_code, tile_id)
);

CREATE TABLE IF NOT EXISTS match_event_logs (
  id BIGSERIAL PRIMARY KEY,
  room_code VARCHAR(32) NOT NULL REFERENCES game_rooms(room_code) ON DELETE CASCADE,
  actor_name VARCHAR(64) NOT NULL,
  event_type VARCHAR(32) NOT NULL,
  die_roll INTEGER,
  from_tile INTEGER,
  to_tile INTEGER,
  amount_delta INTEGER DEFAULT 0,
  summary TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
