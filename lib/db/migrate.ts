import { getDb } from './connection';

function migrate() {
  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      username      TEXT NOT NULL UNIQUE,
      display_name  TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'user'
                    CHECK (role IN ('admin','user')),
      is_active     INTEGER NOT NULL DEFAULT 1,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      capacity    INTEGER NOT NULL,
      location    TEXT,
      amenities   TEXT NOT NULL DEFAULT '[]',
      cover_image TEXT,
      is_active   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS room_images (
      id         TEXT PRIMARY KEY,
      room_id    TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
      path       TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id         TEXT PRIMARY KEY,
      room_id    TEXT NOT NULL REFERENCES rooms(id),
      user_id    TEXT NOT NULL REFERENCES users(id),
      title      TEXT NOT NULL,
      date       TEXT NOT NULL,
      start_at   TEXT NOT NULL,
      end_at     TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      CHECK (start_at < end_at)
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_room_date ON bookings(room_id, date);
    CREATE INDEX IF NOT EXISTS idx_room_images_room   ON room_images(room_id, sort_order);
  `);

  // Additive migration: add is_active to users if missing
  const cols = db.prepare("PRAGMA table_info(users)").all() as { name: string }[];
  const hasIsActive = cols.some((c) => c.name === 'is_active');
  if (!hasIsActive) {
    db.exec("ALTER TABLE users ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1");
  }

  console.log('✅ Migration complete — 4 tables ready');
}

migrate();
