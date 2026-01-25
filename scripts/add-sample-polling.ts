import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as dotenv from 'dotenv';
import { pollingInfo } from '../src/lib/schema';
import { eq, and } from 'drizzle-orm';
import { join } from 'path';

// Load environment variables
dotenv.config({ path: '.env.local' });

const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db");

async function addSamplePollingCenters() {
    try {
        const sqlite = new Database(DATABASE_PATH);
        const db = drizzle(sqlite, { schema: { pollingInfo } });
        
        console.log('Connected to SQLite database');

        // Convert the Google Maps sharing URL to embed URL
        const mapId = '1MZGoFdsY-bwtLBzHMv7n9Vpg3qCexcQ';
        const embedUrl = `https://www.google.com/maps/d/embed?mid=${mapId}`;

        // Sample polling centers for different districts/upazilas
        const sampleCenters = [
            {
                serial: '001',
                name: 'Rangpur Government College',
                map: embedUrl,
                union: 'Rangpur Sadar',
                location: 'College Road, Rangpur Sadar',
                maleVoters: 1200,
                femaleVoters: 1100,
                minority: 50,
                presidingOfficer: 'Abdul Karim',
                contactDetails: '+880 1712-345678',
                category: 'normal' as const,
                districtId: 'rangpur',
                upazilaId: 'rangpur-sadar',
            },
            {
                serial: '002',
                name: 'Carmichael College',
                map: embedUrl,
                union: 'Rangpur Sadar',
                location: 'Station Road, Rangpur Sadar',
                maleVoters: 1500,
                femaleVoters: 1400,
                minority: 30,
                presidingOfficer: 'Fatema Begum',
                contactDetails: '+880 1712-345679',
                category: 'normal' as const,
                districtId: 'rangpur',
                upazilaId: 'rangpur-sadar',
            },
            {
                serial: '003',
                name: 'Dinajpur Zilla School',
                map: embedUrl,
                union: 'Dinajpur Sadar',
                location: 'Main Road, Dinajpur Sadar',
                maleVoters: 1300,
                femaleVoters: 1250,
                minority: 40,
                presidingOfficer: 'Shafiqul Islam',
                contactDetails: '+880 1712-345680',
                category: 'less-dangerous' as const,
                districtId: 'dinajpur',
                upazilaId: 'dinajpur-sadar',
            },
            {
                serial: '004',
                name: 'Kurigram Government High School',
                map: embedUrl,
                union: 'Kurigram Sadar',
                location: 'Hospital Road, Kurigram Sadar',
                maleVoters: 1100,
                femaleVoters: 1050,
                minority: 25,
                presidingOfficer: 'Rupa Akter',
                contactDetails: '+880 1712-345681',
                category: 'normal' as const,
                districtId: 'kurigram',
                upazilaId: 'kurigram-sadar',
            },
            {
                serial: '005',
                name: 'Lalmonirhat Government School',
                map: embedUrl,
                union: 'Lalmonirhat Sadar',
                location: 'Court Road, Lalmonirhat Sadar',
                maleVoters: 1400,
                femaleVoters: 1350,
                minority: 60,
                presidingOfficer: 'Salma Khatun',
                contactDetails: '+880 1712-345682',
                category: 'normal' as const,
                districtId: 'lalmonirhat',
                upazilaId: 'lalmonirhat-sadar',
            },
        ];

        console.log('Adding sample polling centers...\n');

        for (const center of sampleCenters) {
            const [existing] = await db.select().from(pollingInfo).where(
                and(
                    eq(pollingInfo.districtId, center.districtId),
                    eq(pollingInfo.upazilaId, center.upazilaId),
                    eq(pollingInfo.serial, center.serial)
                )
            );

            if (existing) {
                await db.update(pollingInfo).set({ 
                    map: embedUrl,
                    updatedAt: new Date()
                }).where(eq(pollingInfo.id, existing.id));
                console.log(`✅ Updated: ${center.name} (${center.districtId}/${center.upazilaId})`);
            } else {
                await db.insert(pollingInfo).values(center);
                console.log(`✅ Added: ${center.name} (${center.districtId}/${center.upazilaId})`);
            }
        }

        console.log('\n🎉 Sample polling centers added successfully!');
        console.log('\n📍 Maps are now visible in these locations:');
        console.log('   • Home Page: http://localhost:3000');
        console.log('   • Rangpur Sadar Polling: http://localhost:3000/district/rangpur/rangpur-sadar/polling');
        console.log('   • Dinajpur Sadar Polling: http://localhost:3000/district/dinajpur/dinajpur-sadar/polling');
        console.log('   • Kurigram Sadar Polling: http://localhost:3000/district/kurigram/kurigram-sadar/polling');
        console.log('   • Lalmonirhat Sadar Polling: http://localhost:3000/district/lalmonirhat/lalmonirhat-sadar/polling');

        sqlite.close();
        process.exit(0);
    } catch (error) {
        console.error('Error adding polling centers:', error);
        process.exit(1);
    }
}

addSamplePollingCenters();
