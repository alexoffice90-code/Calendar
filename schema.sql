-- Booking Planner — D1 schema
-- Run with: wrangler d1 execute planner-db --file=./schema.sql --remote

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS settings (
  user_id TEXT PRIMARY KEY,
  target REAL NOT NULL DEFAULT 8000,
  currency TEXT NOT NULL DEFAULT '£',
  categories TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date_key TEXT NOT NULL,
  category TEXT,
  customer_name TEXT,
  price REAL DEFAULT 0,
  deposit REAL DEFAULT 0,
  payment_method TEXT,
  notes TEXT,
  completed INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_bookings_user_date ON bookings(user_id, date_key);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
