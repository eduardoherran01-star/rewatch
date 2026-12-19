-- Pilot access is invite-only. Never put raw invite tokens or secrets in this database.
CREATE TABLE IF NOT EXISTS pilot_accounts (
  token_hash TEXT PRIMARY KEY NOT NULL,
  label TEXT NOT NULL,
  monthly_limit INTEGER NOT NULL DEFAULT 20 CHECK(monthly_limit BETWEEN 1 AND 1000),
  active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS pilot_usage (
  token_hash TEXT NOT NULL,
  month TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0 CHECK(used >= 0),
  PRIMARY KEY (token_hash,month),
  FOREIGN KEY (token_hash) REFERENCES pilot_accounts(token_hash)
);
CREATE INDEX IF NOT EXISTS idx_pilot_active ON pilot_accounts(active);

-- Overall request limit for an invite-only pilot, separate from per-invite quotas.
CREATE TABLE IF NOT EXISTS pilot_global_usage (
  month TEXT PRIMARY KEY NOT NULL,
  used INTEGER NOT NULL DEFAULT 0 CHECK(used >= 0)
);

-- Nonrefundable attempt counters: a failed provider response may still incur API cost.
-- These are independent of successful-summary credits, which can be refunded.
CREATE TABLE IF NOT EXISTS pilot_attempts (
  token_hash TEXT NOT NULL,
  day TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0),
  PRIMARY KEY (token_hash, day)
);
CREATE TABLE IF NOT EXISTS pilot_global_attempts (
  day TEXT PRIMARY KEY NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0)
);
