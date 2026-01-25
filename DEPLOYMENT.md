# Deployment Guide - Rangpur Election Portal

## Pre-Deployment Checklist ✅

### ✅ Build Status
- [x] Production build successful
- [x] TypeScript compilation passed
- [x] All routes generated correctly
- [x] MongoDB connection working

### ✅ Code Quality
- [x] ESLint warnings reviewed (non-blocking)
- [x] No critical TypeScript errors
- [x] All components properly typed
- [x] Server actions properly marked with 'use server'

### ✅ Environment Variables Required

**CRITICAL**: Set these in Vercel Project Settings → Environment Variables

```bash
# MongoDB - Use MongoDB Atlas for production
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/rangpur-election?retryWrites=true&w=majority

# NextAuth - Generate new secret for production
NEXTAUTH_SECRET=<generate-new-secret-with-openssl-rand-base64-32>

# NextAuth URL - Your Vercel deployment URL
NEXTAUTH_URL=https://your-project-name.vercel.app

# Environment
NODE_ENV=production
```

### ✅ Database Setup

1. **Create MongoDB Atlas Cluster** (if not already done)
   - Go to https://cloud.mongodb.com
   - Create a free cluster
   - Add database user with username/password
   - Add IP address: `0.0.0.0/0` (allow from anywhere for Vercel)
   - Get connection string and update MONGODB_URI

2. **Run Initial Data Scripts** (after first deployment)
   ```bash
   # Create superadmin user
   npx tsx scripts/create-superadmin.ts
   
   # Populate district and upazila maps
   npx tsx scripts/add-all-maps.ts
   ```

### ✅ Security Checklist

- [x] `.env.local` not committed (in .gitignore)
- [x] No hardcoded secrets in code
- [x] MongoDB URI uses environment variable
- [x] NextAuth secret uses environment variable
- [x] Admin routes protected by middleware
- [x] Server actions validate user permissions

### ⚠️ Known Issues / Notes

1. **ESLint Warnings**: 
   - 22 warnings (mostly unused variables)
   - Non-blocking for deployment
   - Can be fixed later with `npm run lint -- --fix`

2. **Initial Admin Email**:
   - Hardcoded in `session.service.ts`: `co1sigbn@gmail.com`
   - This email has superadmin privileges
   - Change or remove this before production!

3. **Polling Data Migration**:
   - Old polling data schema is incompatible
   - Need to delete or migrate existing data
   - New schema fields: union, location, maleVoters, femaleVoters, minority, presidingOfficer, contactDetails, category

## Vercel Deployment Steps

### 1. Push to GitHub
```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### 2. Import to Vercel
1. Go to https://vercel.com
2. Click "Add New Project"
3. Import your GitHub repository
4. Configure project:
   - Framework Preset: **Next.js**
   - Root Directory: `./` (leave as default)
   - Build Command: `npm run build` (auto-detected)
   - Output Directory: `.next` (auto-detected)

### 3. Add Environment Variables
In Vercel project settings, add:
```
MONGODB_URI=mongodb+srv://...
NEXTAUTH_SECRET=<new-secret>
NEXTAUTH_URL=https://your-project.vercel.app
NODE_ENV=production
```

### 4. Deploy
- Click "Deploy"
- Wait for build to complete
- Visit your deployed site

### 5. Post-Deployment Setup
1. Test login with superadmin credentials
2. Verify all pages load correctly
3. Check MongoDB connection
4. Test CRUD operations (create, read, update, delete)
5. Verify maps display correctly

## Post-Deployment Tasks

### 1. Create Admin Users
```bash
# Run on your local machine, connected to production DB
MONGODB_URI=<production-uri> npx tsx scripts/create-superadmin.ts
```

### 2. Populate Map Data
```bash
# Run on your local machine, connected to production DB
MONGODB_URI=<production-uri> npx tsx scripts/add-all-maps.ts
```

### 3. Remove Hardcoded Admin Email
Edit `src/services/session.service.ts`:
- Remove `|| session?.user?.email === "co1sigbn@gmail.com"`
- Remove `|| user?.email === "co1sigbn@gmail.com"`
- Commit and redeploy

## Monitoring & Maintenance

### Check Application Logs
- Vercel Dashboard → Your Project → Logs
- Monitor for errors and performance issues

### Database Monitoring
- MongoDB Atlas → Clusters → Metrics
- Monitor connection count, operations, storage

### Performance Optimization
- Vercel Analytics (optional)
- Monitor page load times
- Check for slow queries

## Rollback Procedure
If deployment fails:
1. Go to Vercel Dashboard → Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

## Troubleshooting

### Build Fails
- Check environment variables are set correctly
- Review build logs in Vercel dashboard
- Test build locally: `npm run build`

### MongoDB Connection Issues
- Verify MONGODB_URI is correct
- Check MongoDB Atlas network access (whitelist 0.0.0.0/0)
- Verify database user credentials

### Authentication Issues
- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches deployment URL
- Clear browser cookies and try again

### Maps Not Displaying
- Check if map data exists in database
- Run `add-all-maps.ts` script
- Verify Google Maps embed URLs are valid

## Support & Documentation

- Next.js Docs: https://nextjs.org/docs
- Vercel Docs: https://vercel.com/docs
- MongoDB Atlas: https://docs.atlas.mongodb.com
- NextAuth.js: https://next-auth.js.org

---

**Last Updated**: January 2026
**Version**: 1.0.0
