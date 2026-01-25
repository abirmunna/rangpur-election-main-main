# Map Integration Documentation

## Overview

The application now includes map integration features for displaying polling locations. There are two types of maps:

1. **Main Map (Home Page)** - A division-wide map showing all polling locations in Rangpur Division
2. **Upazila Maps** - Individual maps for each upazila's polling centers

## Features Implemented

### 1. Home Page Map Section

- **Location**: Displayed between the Districts Grid and Info Cards sections on the home page
- **Visibility**: 
  - Shown to all users when configured
  - Only superadmin can add/edit the map
  - If no map is configured and user is not superadmin, section is hidden
- **Admin Controls**:
  - Superadmin can add/edit/update the main map via a dialog
  - Fields: Title, Map URL, Description (optional)

### 2. Polling Information Page Maps

- **Location**: Displayed above the polling centers table
- **Map Source**: Uses the map URL from the first polling center entry
- **Note**: All polling centers in an upazila typically share the same map URL

## How to Use

### Setting Up the Main Map (Superadmin Only)

1. Log in as superadmin
2. Navigate to the home page
3. Click "Add Map" button (or "Edit Map" if already configured)
4. Fill in the form:
   - **Title**: e.g., "Rangpur Division Polling Locations"
   - **Map URL**: Your MyMap iframe URL or embed URL
   - **Description**: Optional description of the map
5. Click "Create" or "Update"

### Setting Up Upazila Maps (District Admins)

1. Log in as a district admin
2. Navigate to a specific upazila's polling information page
3. When adding/editing polling centers, provide the map URL
4. All polling centers can share the same map URL (showing all centers in the upazila)
5. The map will automatically display above the table when polling centers exist

## Map URL Format

The application supports embedding maps from various sources. The URL should be an embeddable iframe source.

### MyMap URL Example:
```
https://www.mymap.com/embed/map-id-here
```

### Google My Maps Example:
```
https://www.google.com/maps/d/embed?mid=YOUR_MAP_ID
```

## Technical Details

### New Files Created

1. **Models**:
   - `src/models/MainMap.ts` - MongoDB model for main map data

2. **Services**:
   - `src/services/map.service.ts` - Server actions for map CRUD operations

3. **Components**:
   - `src/components/MapViewer.tsx` - Reusable map display component
   - `src/components/MainMapSection.tsx` - Home page map section with admin controls
   - `src/components/MainMapDialog.tsx` - Dialog for adding/editing main map
   - `src/components/ui/textarea.tsx` - Textarea component for forms

4. **Types**:
   - Added `MainMap` interface to `src/types/index.ts`

### Updated Files

1. **Home Page** (`src/app/(app)/page.tsx`):
   - Changed from sync to async component
   - Added map data fetching
   - Added superadmin check
   - Integrated MainMapSection component

2. **Polling Page** (`src/app/(app)/district/[name]/[upazilaId]/polling/page.tsx`):
   - Added MapViewer component
   - Displays upazila map before the table
   - Map shown only when polling data exists

### Database Schema

**MainMap Collection**:
```typescript
{
  mapUrl: String (required) - URL of the embedded map
  title: String (required) - Display title
  description: String (optional) - Brief description
  timestamps: true - createdAt, updatedAt
}
```

**Note**: Only one main map document exists in the database at any time.

### Authorization

- **Main Map Management**: Restricted to superadmin role only
- **Polling Maps**: Managed through polling information (district admin access)

## Troubleshooting

### Map Not Displaying

1. **Check URL Format**: Ensure the URL is an embed/iframe URL, not a regular view URL
2. **CORS Issues**: Some map services may block embedding - check browser console
3. **Permissions**: Verify map privacy settings allow public embedding

### Admin Controls Not Showing

1. **Superadmin Only**: Only users with role "superadmin" can manage the main map
2. **Session Check**: Ensure you're logged in with the correct role

### Map Shows Wrong Data

- Each upazila uses the map URL from polling center entries
- Update the map URL in any polling center entry to change the displayed map
- All polling centers in an upazila typically share the same map URL

## Future Enhancements

Potential improvements for consideration:

1. **Separate Upazila Map Management**: Create dedicated upazila map entries instead of using polling center map field
2. **Map Preview**: Show map preview in the dialog before saving
3. **Multiple Map Support**: Support different map views (satellite, terrain, etc.)
4. **Responsive Height**: Auto-adjust map height based on screen size
5. **Loading States**: Add loading indicators while maps load

## Security Considerations

- Map URLs are validated as proper URLs in the form schema
- Only authenticated admins can modify map data
- Database operations use proper authorization checks
- Map data is revalidated on updates to keep cache fresh
