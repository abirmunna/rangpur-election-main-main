import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as dotenv from 'dotenv';
import { mainMaps } from '../src/lib/schema';
import { join } from 'path';

// Load environment variables
dotenv.config({ path: '.env.local' });

const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db");

async function addMainMap() {
    try {
        const sqlite = new Database(DATABASE_PATH);
        const db = drizzle(sqlite, { schema: { mainMaps } });
        
        console.log('Connected to SQLite database');

        // Convert the Google Maps sharing URL to embed URL
        const shareUrl = 'https://www.google.com/maps/d/u/1/edit?mid=1MZGoFdsY-bwtLBzHMv7n9Vpg3qCexcQ&usp=sharing';
        const mapId = '1MZGoFdsY-bwtLBzHMv7n9Vpg3qCexcQ';
        const embedUrl = `https://www.google.com/maps/d/embed?mid=${mapId}`;

        // Check if main map already exists
        const [existingMap] = await db.select().from(mainMaps).limit(1);

        if (existingMap) {
            // Update existing map
            await db.update(mainMaps).set({
                mapUrl: embedUrl,
                title: 'Rangpur Division Polling Locations',
                description: 'All polling centers across Rangpur Division for National Parliament Election 2026',
                updatedAt: new Date()
            }).where(eq(mainMaps.id, existingMap.id));
            console.log('✅ Main map updated successfully!');
        } else {
            // Create new map
            await db.insert(mainMaps).values({
                mapUrl: embedUrl,
                title: 'Rangpur Division Polling Locations',
                description: 'All polling centers across Rangpur Division for National Parliament Election 2026'
            });
            console.log('✅ Main map added successfully!');
        }

        console.log('');
        console.log('Map Details:');
        console.log('============');
        console.log('Original URL:', shareUrl);
        console.log('Embed URL:', embedUrl);
        console.log('Title: Rangpur Division Polling Locations');
        console.log('');
        console.log('🗺️  Map is now visible on the home page!');
        console.log('📍 Visit: http://localhost:3000');

        sqlite.close();
        process.exit(0);
    } catch (error) {
        console.error('Error adding main map:', error);
        process.exit(1);
    }
}

// Import eq for the update query
import { eq } from 'drizzle-orm';

addMainMap();
