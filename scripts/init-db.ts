import Database from "better-sqlite3"
import { drizzle } from "drizzle-orm/better-sqlite3"
import { migrate } from "drizzle-orm/better-sqlite3/migrator"
import { sql } from "drizzle-orm"
import * as schema from "../src/lib/schema"
import { join } from "path"

const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db")

console.log("Initializing SQLite database...")
console.log("Database path:", DATABASE_PATH)

const sqlite = new Database(DATABASE_PATH)

// Enable WAL mode for better concurrent access
sqlite.pragma("journal_mode = WAL")

// Enable foreign keys
sqlite.pragma("foreign_keys = ON")

const db = drizzle(sqlite, { schema })

console.log("Creating tables...")

// Create tables manually
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT,
    role TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS candidates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    constituency TEXT NOT NULL,
    party TEXT NOT NULL,
    contact_number TEXT NOT NULL,
    district_id TEXT NOT NULL,
    upazila_id TEXT NOT NULL,
    drive_file_id TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location TEXT NOT NULL,
    incident TEXT NOT NULL,
    category TEXT NOT NULL,
    requirements TEXT DEFAULT 'None',
    action TEXT NOT NULL,
    district_id TEXT NOT NULL,
    upazila_id TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS army_camps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unit TEXT NOT NULL,
    location TEXT NOT NULL,
    map TEXT NOT NULL,
    manpower INTEGER NOT NULL,
    contact_number TEXT NOT NULL,
    district_id TEXT NOT NULL,
    upazila_id TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS polling_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    serial TEXT NOT NULL,
    name TEXT NOT NULL,
    "union" TEXT NOT NULL,
    location TEXT NOT NULL,
    map TEXT NOT NULL,
    male_voters INTEGER NOT NULL DEFAULT 0,
    female_voters INTEGER NOT NULL DEFAULT 0,
    minority INTEGER NOT NULL DEFAULT 0,
    presiding_officer TEXT NOT NULL,
    contact_details TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'normal',
    district_id TEXT NOT NULL,
    upazila_id TEXT NOT NULL,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS main_maps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    map_url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS district_maps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    district_id TEXT NOT NULL UNIQUE,
    map_url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS upazila_maps (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    district_id TEXT NOT NULL,
    upazila_id TEXT NOT NULL,
    map_url TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    created_at INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
    UNIQUE(district_id, upazila_id)
  );

  CREATE INDEX IF NOT EXISTS idx_candidates_upazila ON candidates(upazila_id);
  CREATE INDEX IF NOT EXISTS idx_updates_upazila ON updates(upazila_id);
  CREATE INDEX IF NOT EXISTS idx_army_camps_upazila ON army_camps(upazila_id);
  CREATE INDEX IF NOT EXISTS idx_polling_info_upazila ON polling_info(upazila_id);
  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
`)

console.log("Tables created successfully!")
console.log("Database initialization complete!")

sqlite.close()
