import { db } from '@/db';
import { user } from '@/db/schema';
import { eq } from 'drizzle-orm';

async function main() {
    const currentTimestamp = new Date();
    const testUsers = [
        {
            id: crypto.randomUUID(),
            name: 'John Doe',
            email: 'john@example.com',
            emailVerified: true,
            image: null,
            role: 'user',
            isApproved: false,
            approvedAt: null,
            createdAt: currentTimestamp,
            updatedAt: currentTimestamp,
        },
        {
            id: crypto.randomUUID(),
            name: 'Jane Smith',
            email: 'jane@example.com',
            emailVerified: true,
            image: null,
            role: 'user',
            isApproved: false,
            approvedAt: null,
            createdAt: currentTimestamp,
            updatedAt: currentTimestamp,
        },
        {
            id: crypto.randomUUID(),
            name: 'Bob Johnson',
            email: 'bob@example.com',
            emailVerified: true,
            image: null,
            role: 'user',
            isApproved: true,
            approvedAt: currentTimestamp,
            createdAt: new Date(currentTimestamp.getTime() - 86400000), // 1 day earlier
            updatedAt: currentTimestamp,
        }
    ];

    const usersToCreate = [];
    
    for (const testUser of testUsers) {
        const existingUser = await db.select().from(user).where(eq(user.email, testUser.email)).limit(1);
        
        if (existingUser.length > 0) {
            console.log(`⚠️ Skipped ${testUser.name} - already exists`);
        } else {
            usersToCreate.push(testUser);
            console.log(`✅ Will create ${testUser.name}`);
        }
    }

    if (usersToCreate.length > 0) {
        await db.insert(user).values(usersToCreate);
        console.log(`✅ Created ${usersToCreate.length} test users successfully`);
    } else {
        console.log('✅ All test users already exist - no users created');
    }
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});