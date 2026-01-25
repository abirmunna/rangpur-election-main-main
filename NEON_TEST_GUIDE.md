# 🧪 Neon Connection Test Guide

## What You Need to Do:

### Step 1: Add Neon Connection String to .env.local

1. Open `.env.local` in your editor
2. Add this line:
```
DATABASE_URL=postgresql://user:password@ep-xxxx.neon.tech/rangpur_election?sslmode=require
```
3. Replace with YOUR actual connection string from Neon (see VERCEL_DEPLOYMENT.md)

### Step 2: Run the Test

```bash
node test-neon-connection.js
```

### Step 3: Check Results

**✅ If Connection Works:**
```
🧪 Testing Neon connection at http://localhost:3000
DATABASE_URL: ✅ Set

✅ Neon Connection Success!

PostgreSQL Version:
PostgreSQL 16.0 on x86_64-pc-linux-gnu, compiled by gcc (GCC) 12.2.0, 64-bit
```

**Then visit**: http://localhost:3000

---

**❌ If Connection Fails:**

| Error | Cause | Fix |
|-------|-------|-----|
| `DATABASE_URL: ❌ Not set` | Missing env var | Add DATABASE_URL to .env.local |
| `ENOTFOUND` | Wrong host | Check Neon connection string format |
| `FATAL: password authentication failed` | Wrong password | Reset password in Neon dashboard |
| `database does not exist` | Wrong DB name | Create database in Neon or fix name |

---

## When You Have DATABASE_URL Ready:

```bash
# Update .env.local with your actual Neon connection string
# Then test:
node test-neon-connection.js

# Visit http://localhost:3000 in your browser
```

---

## What's Being Tested:

This script:
1. ✅ Reads `DATABASE_URL` from `.env.local`
2. ✅ Connects to Neon PostgreSQL
3. ✅ Runs a simple query: `SELECT version()`
4. ✅ Shows the PostgreSQL version if successful
5. ✅ Shows error message if it fails

---

## Next Step After Success:

Once you confirm Neon connection works:
1. Deploy to Vercel
2. Add same DATABASE_URL to Vercel environment variables
3. App will use PostgreSQL automatically! 🎉
