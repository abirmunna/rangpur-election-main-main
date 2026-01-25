import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { districts } from '../src/lib/districts';
import { districtMaps, upazilaMaps } from '../src/lib/schema';
import { eq, and } from 'drizzle-orm';
import { join } from 'path';

const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db");
const MAP_URL = 'https://www.google.com/maps/d/embed?mid=1MZGoFdsY-bwtLBzHMv7n9Vpg3qCexcQ';

async function addAllMaps() {
    try {
        console.log('Connecting to SQLite database...');
        const sqlite = new Database(DATABASE_PATH);
        const db = drizzle(sqlite, { schema: { districtMaps, upazilaMaps } });
        console.log('Connected successfully!');

        let districtCount = 0;
        let upazilaCount = 0;

        // Add district maps
        console.log('\n--- Adding District Maps ---');
        for (const district of districts) {
            try {
                const [existingMap] = await db.select().from(districtMaps).where(eq(districtMaps.districtId, district.id));
                
                if (existingMap) {
                    console.log(`✓ District map already exists: ${district.name}`);
                } else {
                    await db.insert(districtMaps).values({
                        districtId: district.id,
                        title: `${district.name} District Map`,
                        description: `Interactive map showing polling locations and key areas in ${district.name} district`,
                        mapUrl: MAP_URL
                    });
                    districtCount++;
                    console.log(`✓ Added district map: ${district.name}`);
                }
            } catch (error) {
                const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                console.error(`✗ Failed to add district map for ${district.name}:`, errorMessage);
            }
        }

        // Add upazila maps
        console.log('\n--- Adding Upazila Maps ---');
        for (const district of districts) {
            console.log(`\nProcessing ${district.name} district...`);
            
            for (const upazila of district.upazilas) {
                try {
                    const [existingMap] = await db.select().from(upazilaMaps).where(
                        and(
                            eq(upazilaMaps.districtId, district.id),
                            eq(upazilaMaps.upazilaId, upazila.id)
                        )
                    );
                    
                    if (existingMap) {
                        console.log(`  ✓ Upazila map already exists: ${upazila.nameEn}`);
                    } else {
                        await db.insert(upazilaMaps).values({
                            districtId: district.id,
                            upazilaId: upazila.id,
                            title: `${upazila.nameBn} Map`,
                            description: `Interactive map showing polling centers and locations in ${upazila.nameEn} upazila`,
                            mapUrl: MAP_URL
                        });
                        upazilaCount++;
                        console.log(`  ✓ Added upazila map: ${upazila.nameEn}`);
                    }
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                    console.error(`  ✗ Failed to add upazila map for ${upazila.nameEn}:`, errorMessage);
                }
            }
        }

        console.log('\n=== Summary ===');
        console.log(`Districts: ${districtCount} new maps added (${districts.length} total districts)`);
        console.log(`Upazilas: ${upazilaCount} new maps added (${districts.reduce((sum, d) => sum + d.upazilas.length, 0)} total upazilas)`);
        console.log('\nAll maps have been populated successfully!');

        sqlite.close();
        console.log('\nSQLite database connection closed');
    } catch (error) {
        console.error('Error populating maps:', error);
        process.exit(1);
    }
}

addAllMaps();
