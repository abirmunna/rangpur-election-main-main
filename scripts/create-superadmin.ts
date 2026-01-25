import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { hash } from 'bcryptjs';
import * as dotenv from 'dotenv';
import { users } from '../src/lib/schema';
import { eq } from 'drizzle-orm';
import { join } from 'path';

// Load environment variables
dotenv.config({ path: '.env.local' });

const DATABASE_PATH = process.env.DATABASE_PATH || join(process.cwd(), "election.db");

async function createSuperAdmin() {
    try {
        const sqlite = new Database(DATABASE_PATH);
        const db = drizzle(sqlite, { schema: { users } });
        
        console.log('Connected to SQLite database');

        const email = 'co1sigbn@gmail.com';
        const password = '1234567890';
        const name = 'Super Administrator';

        // Check if user already exists
        const [existingUser] = await db.select().from(users).where(eq(users.email, email));

        if (existingUser) {
            console.log('Superadmin user already exists!');
            console.log('Email:', email);
            console.log('Use existing password to login');
            sqlite.close();
            process.exit(0);
        }

        // Hash password
        const hashedPassword = await hash(password, 10);

        // Create superadmin user
        await db.insert(users).values({
            name,
            email,
            password: hashedPassword,
            role: 'superadmin',
        });

        console.log('✅ Superadmin user created successfully!');
        console.log('');
        console.log('Login Credentials:');
        console.log('==================');
        console.log('Email:', email);
        console.log('Password:', password);
        console.log('');
        console.log('⚠️  IMPORTANT: Change this password after first login!');

        sqlite.close();
        process.exit(0);
    } catch (error) {
        console.error('Error creating superadmin:', error);
        process.exit(1);
    }
}

createSuperAdmin();
