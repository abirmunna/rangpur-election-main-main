'use server'

import Database from "better-sqlite3"
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3"
import postgres from "postgres"
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js"
import * as schema from "./schema"
import { join } from "path"

const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db")
const DB_TYPE = process.env.DATABASE_URL ? 'postgres' : 'sqlite'

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
interface DatabaseCache {
    conn: any
}

declare global {
    var database: DatabaseCache
}

let cached: DatabaseCache = global.database

if (!cached) {
    cached = global.database = { conn: null }
}

async function getDb() {
    if (cached.conn) {
        return cached.conn
    }

    if (DB_TYPE === 'postgres' && process.env.DATABASE_URL) {
        console.log("Connecting to PostgreSQL database...")
        
        const client = postgres(process.env.DATABASE_URL)
        cached.conn = drizzlePostgres(client, { schema })
        
        console.log("PostgreSQL database connected successfully")
    } else {
        console.log("Connecting to SQLite database...")
        
        const sqlite = new Database(DATABASE_PATH)
        
        // Enable WAL mode for better concurrent access
        sqlite.pragma("journal_mode = WAL")
        
        // Enable foreign keys
        sqlite.pragma("foreign_keys = ON")
        
        cached.conn = drizzleSqlite(sqlite, { schema })
        
        console.log("SQLite database connected successfully")
    }
    
    return cached.conn
}

async function dbConnect() {
    return getDb()
}

export default dbConnect
export { getDb }
