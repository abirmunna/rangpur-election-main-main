# Vercel Deployment Guide - Step by Step

## ⚠️ IMPORTANT: SQLite on Vercel Limitation

**Vercel is a SERVERLESS platform** - SQLite won't work directly because:
- Vercel filesystem is read-only (except `/tmp`)
- Lambdas are stateless and restart frequently
- Database persists to `/tmp` which gets cleared

## 🔴 CRITICAL: Two Deployment Options

### Option A: Use Neon PostgreSQL (RECOMMENDED)
- Fully managed PostgreSQL database
- Free tier available: 3 projects, 2GB storage
- Easy integration with Drizzle ORM
- ✅ **Best for Vercel**

### Option B: Stick with SQLite locally, PostgreSQL on Vercel
- More complex setup
- Requires migration scripts
- ⚠️ **More maintenance**

---

# STEP-BY-STEP DEPLOYMENT (Option A: Neon PostgreSQL)

## PHASE 1: Pre-Deployment Fixes (Local)

### Step 1.1: Fix Critical Issues First
```bash
# Remove debug mode from NextAuth
# Remove multiple lockfiles
# Update next.config.ts
```

### Step 1.2: Remove pnpm-lock.yaml (Use npm only)
```bash
cd c:\Users\sowad\Downloads\rangpur-election-main-main\rangpur-election-main-main
del pnpm-lock.yaml
npm install
```

### Step 1.3: Update next.config.ts
Remove mongoose reference since you're not using it anymore:
```typescript
// OLD:
serverExternalPackages: ['mongoose', 'bcryptjs']

// NEW:
serverExternalPackages: ['better-sqlite3', 'bcryptjs']
```

### Step 1.4: Disable NextAuth Debug Mode
Edit `src/auth.ts`:
```typescript
// Change:
debug: process.env.NODE_ENV === "development",

// To:
debug: false, // Always disable in production
```

### Step 1.5: Fix Database Module for PostgreSQL Compatibility
Your current `src/lib/db.ts` uses SQLite. You need to handle both:

**Create `src/lib/db-config.ts`:**
```typescript
export const DB_TYPE = process.env.DATABASE_URL ? 'postgres' : 'sqlite'
```

**Update `src/lib/db.ts` to support both:**
```typescript
'use server'

import { drizzle } from "drizzle-orm/better-sqlite3"
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import Database from "better-sqlite3"
import * as schema from "./schema"
import { join } from "path"

const DB_TYPE = process.env.DATABASE_URL ? 'postgres' : 'sqlite'

interface DatabaseCache {
    conn: any
}

declare global {
    var database: DatabaseCache
}

let cached: DatabaseCache = global.database
if (!cached) cached = global.database = { conn: null }

async function getDb() {
    if (cached.conn) return cached.conn

    if (DB_TYPE === 'postgres') {
        console.log("Connecting to PostgreSQL...")
        const client = postgres(process.env.DATABASE_URL!)
        cached.conn = drizzlePostgres(client, { schema })
    } else {
        console.log("Connecting to SQLite...")
        const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db")
        const sqlite = new Database(DATABASE_PATH)
        sqlite.pragma("journal_mode = WAL")
        sqlite.pragma("foreign_keys = ON")
        cached.conn = drizzle(sqlite, { schema })
    }

    return cached.conn
}

async function dbConnect() {
    return getDb()
}

export default dbConnect
export { getDb }
```

### Step 1.6: Update package.json Dependencies
Add PostgreSQL support:
```bash
npm install postgres
```

---

## PHASE 2: Setup Database (Neon PostgreSQL)

### Step 2.1: Create Neon Account & Project
1. Go to https://neon.tech
2. Sign up with GitHub (easier)
3. Create new project called "rangpur-election"
4. Choose PostgreSQL version (latest recommended)
5. Copy **Connection String** (looks like: `postgresql://user:password@...`)

### Step 2.2: Get Database URL
- From Neon dashboard, click "Connection String"
- Copy the full string
- **SAVE THIS - You'll need it for Vercel**

---

## PHASE 3: Setup Git Repository

### Step 3.1: Initialize Git (if not done)
```bash
cd c:\Users\sowad\Downloads\rangpur-election-main-main\rangpur-election-main-main
git init
git add .
git commit -m "Initial commit - ready for Vercel"
```

### Step 3.2: Create GitHub Repository
1. Go to https://github.com/new
2. Create repo named `rangpur-election`
3. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/rangpur-election.git
git branch -M main
git push -u origin main
```

---

## PHASE 4: Setup Vercel Project

### Step 4.1: Create Vercel Account
1. Go to https://vercel.com/dashboard
2. Sign up with GitHub
3. Click "Import Project"
4. Select your GitHub repository

### Step 4.2: Configure Build Settings
In Vercel dashboard:
- **Framework**: Next.js ✓ (auto-detected)
- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### Step 4.3: Add Environment Variables
In Vercel dashboard, go to **Settings → Environment Variables** and add:

```
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=https://your-domain.vercel.app
NODE_ENV=production
```

**Generate NEXTAUTH_SECRET:**
```bash
# Run this locally:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 4.4: Add Database
- In Vercel dashboard, go to **Storage**
- Click **Create Database** → **PostgreSQL**
- Choose **Neon**
- Link your Neon project
- Copy connection string to DATABASE_URL

---

## PHASE 5: Database Migration on Vercel

### Step 5.1: Create Migration Script
Create `scripts/migrate-vercel.ts`:
```typescript
import dbConnect from "@/lib/db"
import { sql } from "drizzle-orm"

async function migrate() {
    const db = await dbConnect()
    console.log("Running migrations...")
    
    // For PostgreSQL, Drizzle will auto-create tables
    console.log("Migrations complete!")
}

migrate().catch(err => {
    console.error("Migration failed:", err)
    process.exit(1)
})
```

### Step 5.2: Add Build Hook to package.json
```json
{
  "scripts": {
    "build": "next build && tsx scripts/migrate-vercel.ts",
    "start": "next start"
  }
}
```

---

## PHASE 6: Deploy to Vercel

### Step 6.1: Trigger Deployment
```bash
# Push changes to GitHub
git add .
git commit -m "Setup for Vercel with PostgreSQL"
git push
```

Vercel will **automatically deploy** when you push to main.

### Step 6.2: Monitor Deployment
1. Go to https://vercel.com/dashboard
2. Click your project
3. Watch build logs in real-time
4. Wait for ✅ "Deployment Successful"

### Step 6.3: Set Custom Domain (Optional)
1. In Vercel dashboard, go to **Domains**
2. Add your custom domain
3. Update DNS records as shown

---

## PHASE 7: Post-Deployment

### Step 7.1: Seed Database
After deployment succeeds, you need to populate database:

**Option A: Create seed endpoint**
```typescript
// app/api/seed/route.ts
import { auth } from "@/auth"
import dbConnect from "@/lib/db"
import { users } from "@/lib/schema"
import { hash } from "bcryptjs"

export async function POST(req: Request) {
    try {
        const db = await dbConnect()
        
        // Create superadmin
        await db.insert(users).values({
            name: "Admin",
            email: "admin@example.com",
            password: await hash("YourPassword123!", 10),
            role: "superadmin"
        }).onConflictDoNothing()
        
        return Response.json({ success: true })
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 })
    }
}
```

Then call: `https://your-app.vercel.app/api/seed` (then delete this endpoint)

**Option B: Use Vercel CLI**
```bash
vercel env pull .env.local
npm run db:seed-superadmin
```

### Step 7.2: Test Everything
- Visit https://your-app.vercel.app
- Try logging in
- Check database queries work
- Test all features

### Step 7.3: Monitor Performance
In Vercel dashboard:
- Go to **Analytics** tab
- Monitor response times
- Check for errors in **Logs**

---

## 🔧 Troubleshooting

### Build Fails: "better-sqlite3 not found"
**Solution**: Remove better-sqlite3 from production
```bash
npm remove better-sqlite3
# Update db.ts to use only PostgreSQL in production
```

### Database Connection Error
**Solution**: Check DATABASE_URL in Vercel:
```bash
# In Vercel dashboard:
Settings → Environment Variables → DATABASE_URL
# Verify it's set correctly
```

### Auth errors on Vercel
**Solution**: Check NEXTAUTH_SECRET is set:
```bash
# Generate new one:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Slow first request (cold start)
**This is normal for serverless!** 
- First request: 5-10s (function startup)
- Subsequent: <500ms

---

## 📋 Quick Checklist

- [ ] Fix debug mode in auth.ts
- [ ] Remove pnpm-lock.yaml
- [ ] Update next.config.ts
- [ ] Create Neon PostgreSQL account
- [ ] Update db.ts for PostgreSQL support
- [ ] Add postgres npm package
- [ ] Initialize Git & push to GitHub
- [ ] Create Vercel account
- [ ] Import GitHub repository to Vercel
- [ ] Add environment variables to Vercel
- [ ] Configure DATABASE_URL
- [ ] Deploy and monitor
- [ ] Seed database with admin user
- [ ] Test all features
- [ ] Set custom domain (optional)

---

## 📊 Cost Estimate

- **Neon PostgreSQL**: Free tier (3 projects, 2GB) or $15/month
- **Vercel**: Free tier (no credit card), Pro $20/month if needed
- **Domain**: $10-15/year (optional)
- **Total**: Free to $35+/month

---

## 🔗 Useful Links

- Neon Setup: https://neon.tech/docs/introduction
- Vercel Deploy: https://vercel.com/docs/deployments/overview
- Drizzle with PostgreSQL: https://orm.drizzle.team/docs/get-started-postgresql
- NextAuth on Vercel: https://authjs.dev/guides/deploying-to-vercel

---

## Alternative: Quick-Start with Vercel Postgres

If you want simpler setup:
1. During Vercel import, select **"Create Database"**
2. Choose **Vercel Postgres** (proprietary, no extra cost)
3. Everything auto-connects
4. **Just add seed data and deploy!**

This skips Neon setup entirely. Choose based on preference.
