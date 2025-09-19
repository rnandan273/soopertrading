import { db } from '@/db';
import { user } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

async function main() {
    // Check if admin user already exists
    const existingAdmin = await db.select().from(user).where(eq(user.role, 'admin')).limit(1);
    
    if (existingAdmin.length > 0) {
        console.log('Admin user already exists, skipping...');
        return;
    }

    // Create admin user
    const adminUser = {
        id: randomUUID(),
        name: 'Admin',
        email: 'admin@example.com',
        emailVerified: true,
        image: null,
        role: 'admin',
        isApproved: true,
        approvedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    await db.insert(user).values(adminUser);
    
    console.log('✅ Admin user created successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});