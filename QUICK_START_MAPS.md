# Quick Start Guide - Maps & Login

## 🔐 Login Credentials

### Superadmin Account
```
Email: admin@rangpur.com
Password: Admin@123456
```

**⚠️ IMPORTANT**: Please change this password after your first login for security!

---

## 🗺️ Adding Maps to the Application

There are **TWO places** where you need to add map URLs:

### 1️⃣ Main Map (Home Page) - Division-Wide Map

**Who can add**: Only **Superadmin**

**Steps**:
1. Login with superadmin credentials
2. Go to the **Home Page** (http://localhost:3000)
3. Scroll down past the district cards
4. You'll see a section titled "Polling Locations" with an **"Add Map"** button
5. Click **"Add Map"**
6. Fill in the form:
   - **Title**: e.g., "Rangpur Division Polling Locations"
   - **Map URL**: Your MyMap embed URL (see format below)
   - **Description**: Optional description
7. Click **"Create"**
8. The map will appear on the home page for all users to see

**Example Main Map Title**: "All Polling Centers - Rangpur Division 2026"

---

### 2️⃣ Upazila Maps (Polling Information Pages)

**Who can add**: **District Admins** and **Superadmin**

**Steps**:
1. Login with admin credentials
2. Navigate to a district (e.g., Rangpur)
3. Select an upazila (e.g., Rangpur Sadar)
4. Click on **"Polling Information"** tab
5. Click **"Add Polling Center"** button
6. Fill in all polling center details including:
   - Serial, Name, Constituency, etc.
   - **Map**: Your MyMap URL for that upazila
7. Click **"Create"**
8. The map will automatically appear above the polling centers table

**Note**: All polling centers in an upazila typically share the same map URL. Just use the same URL when adding multiple centers.

---

## 📍 MyMap URL Format

### Getting Your MyMap Embed URL

1. **Create your map on MyMap** (or Google My Maps, etc.)
2. Click on the **Share/Embed** button
3. Copy the **iframe src URL** or **embed URL**

### Example URLs that work:

#### MyMap:
```
https://www.mymap.com/embed/12345
```

#### Google My Maps:
```
https://www.google.com/maps/d/embed?mid=1a2b3c4d5e6f7g8h9i0j
```

#### Embedded iFrame format (extract the src):
```html
<iframe src="https://your-map-service.com/embed/map-id"></iframe>
```
Copy only the URL from `src=""` attribute.

---

## 🎯 Quick Visual Guide

```
HOME PAGE (Superadmin only)
├── Hero Section
├── Districts Grid (8 districts)
├── 🗺️ MAIN MAP SECTION ← Add division-wide map here
├── Info Cards
└── Footer

POLLING INFORMATION PAGE (District Admins)
├── Header
├── 🗺️ UPAZILA MAP ← Automatically shows from polling center data
└── Polling Centers Table
    └── Each row has "View Map" button
```

---

## 🔄 Testing the Maps

### Test Main Map:
1. Login as superadmin
2. Add main map URL
3. Logout
4. Visit home page as guest - map should be visible to everyone

### Test Upazila Map:
1. Login as district admin
2. Go to any upazila's polling information
3. Add a polling center with map URL
4. Map will appear above the table immediately

---

## 🛠️ Troubleshooting

### Map not showing?
- ✅ Check URL is an **embed URL**, not a regular view URL
- ✅ Ensure URL starts with `https://`
- ✅ Check browser console for CORS errors
- ✅ Verify map privacy settings allow public embedding

### "Add Map" button not visible?
- ✅ You must be logged in as **superadmin** (for home page)
- ✅ You must be logged in as **district admin** (for polling pages)

### Map URL field validation error?
- ✅ URL must be valid format: `https://example.com/path`
- ✅ Remove any extra quotes or spaces

---

## 📝 Example Workflow

### Adding Main Map (Superadmin):
```
1. Login → admin@rangpur.com / Admin@123456
2. Home Page → Scroll to "Polling Locations"
3. Click "Add Map"
4. Enter:
   - Title: "Rangpur Division Polling Centers 2026"
   - URL: https://www.google.com/maps/d/embed?mid=YOUR_MAP_ID
   - Description: "All 8 districts polling locations"
5. Save → Map appears on home page
```

### Adding Upazila Map (District Admin):
```
1. Login with district admin account
2. Navigate: Rangpur → Rangpur Sadar → Polling Information
3. Click "Add Polling Center"
4. Fill form:
   - Serial: "001"
   - Name: "Rangpur Govt. School"
   - Map: https://www.mymap.com/embed/rangpur-sadar
   - ... other fields
5. Save → Map appears above table
```

---

## 🎨 Map Display Details

### Main Map (Home Page):
- **Height**: 600px
- **Width**: Full container width
- **Visibility**: Everyone (public)
- **Management**: Superadmin only

### Upazila Map (Polling Pages):
- **Height**: 450px
- **Width**: Full container width
- **Visibility**: Everyone (public)
- **Management**: District admins + Superadmin
- **Source**: Uses map URL from first polling center entry

---

## 📧 Need Help?

If you encounter issues:
1. Check MongoDB is running: `docker ps`
2. Check dev server is running: `npm run dev`
3. Check browser console for errors (F12)
4. Verify login credentials are correct

Happy mapping! 🗺️✨
