# SQLite Migration Guide

This project has been migrated from MongoDB to SQLite using Drizzle ORM.

## What Changed

### Database System
- **Before**: MongoDB with Mongoose ORM
- **After**: SQLite with Drizzle ORM and better-sqlite3

### Key Changes

1. **Database File**: The database is now stored in a local file (`election.db` by default) instead of requiring a MongoDB server.

2. **ID Fields**: All ID fields are now integers (auto-incrementing) instead of MongoDB ObjectIDs (strings).

3. **Environment Variables**: 
   - Removed: `MONGODB_URI`
   - Added: `DATABASE_PATH` (optional, defaults to `./election.db`)

4. **Dependencies**:
   - Removed: `mongoose`
   - Added: `drizzle-orm`, `better-sqlite3`, `drizzle-kit`, `@types/better-sqlite3`

## Getting Started

### 1. Update Environment Variables

Copy the example file and update it:
```bash
cp .env.example .env.local
```

Update `.env.local`:
```env
DATABASE_PATH=./election.db
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

### 2. Initialize the Database

Run the initialization script to create all tables:
```bash
npm run db:init
```

### 3. Create Superadmin User

Create the initial superadmin account:
```bash
npm run db:seed-superadmin
```

Default credentials:
- Email: co1sigbn@gmail.com
- Password: 1234567890

### 4. Start the Application

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Database Schema

The SQLite database includes the following tables:

- **users**: User accounts and authentication
- **candidates**: Election candidates information
- **updates**: Security updates and incidents
- **army_camps**: Military camp locations and details
- **polling_info**: Polling station information
- **main_maps**: Main district map
- **district_maps**: Individual district maps
- **upazila_maps**: Upazila-level maps

## Migrating Data from MongoDB

If you have existing data in MongoDB that you need to migrate:

1. Export data from MongoDB:
```bash
mongoexport --uri="mongodb://localhost:27017/rangpur-election" --collection=users --out=users.json
# Repeat for each collection
```

2. Create a custom migration script to import the data into SQLite
3. Adjust the ID fields (MongoDB ObjectIDs to SQLite integers)

## Development Notes

### Database Location

The database file is created in the project root by default (`./election.db`). You can change this by setting the `DATABASE_PATH` environment variable.

### Backup

To backup your database, simply copy the `election.db` file:
```bash
cp election.db election.db.backup
```

### Inspecting the Database

You can use any SQLite client to inspect the database:
- [DB Browser for SQLite](https://sqlitebrowser.org/)
- [SQLite CLI](https://www.sqlite.org/cli.html)
- VS Code extension: SQLite Viewer

### WAL Mode

The database uses Write-Ahead Logging (WAL) mode for better concurrent access. This creates additional files (`election.db-shm` and `election.db-wal`). These are normal and should not be deleted while the app is running.

## Troubleshooting

### Database Locked Error

If you see "database is locked" errors:
1. Make sure no other process is using the database
2. Close any SQLite browser tools
3. Restart the development server

### Missing Tables

If you get errors about missing tables:
```bash
npm run db:init
```

### Permission Issues

Make sure the application has write permissions to the directory where `election.db` is located.

## Benefits of SQLite

1. **No Server Required**: No need to run MongoDB server
2. **Easier Deployment**: Single file database
3. **Better Performance**: For small to medium datasets
4. **Simpler Backup**: Just copy the `.db` file
5. **Local Development**: No network latency
6. **Type Safety**: Drizzle ORM provides full TypeScript support
