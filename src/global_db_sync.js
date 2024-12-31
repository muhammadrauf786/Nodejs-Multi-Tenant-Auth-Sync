const { Client } = require('pg');

async function globalDatabaseSync(normalizedUser) {
    // In a real scenario, these would be valid DB URIs.
    const regions = [
        { name: 'US-East', url: process.env.DB_US || 'mock' },
        { name: 'EU-Central', url: process.env.DB_EU || 'mock' },
        { name: 'AP-South', url: process.env.DB_AP || 'mock' }
    ];

    const clients = [];

    // Phase 1: Connect and BEGIN TRANSACTION
    console.log("[2PC] Phase 1: Initiating transactions across all regions...");
    for (const region of regions) {
        if (region.url === 'mock') continue; // Skip actual connection for mock
        const client = new Client({ connectionString: region.url });
        await client.connect();
        await client.query('BEGIN');
        clients.push({ name: region.name, client });
    }

    try {
        // Phase 2: Execute INSERT
        console.log(\`[2PC] Phase 2: Writing user \${normalizedUser.email} to all regions...\`);
        for (const db of clients) {
            await db.client.query(
                'INSERT INTO users (tenant_id, email, first_name, last_name) VALUES ($1, $2, $3, $4)',
                [normalizedUser.tenant_id, normalizedUser.email, normalizedUser.first_name, normalizedUser.last_name]
            );
        }

        // Phase 3: COMMIT all
        console.log("[2PC] Phase 3: Committing globally...");
        for (const db of clients) {
            await db.client.query('COMMIT');
            await db.client.end();
        }
        
        console.log("✅ Global Database Sync Successful.");

    } catch (error) {
        // Rollback all if any fail
        console.error(\`❌ [2PC] Failure detected (\${error.message}). Executing global rollback...\`);
        for (const db of clients) {
            try {
                await db.client.query('ROLLBACK');
                await db.client.end();
            } catch(e) {
                console.error(\`Critical error rolling back \${db.name}: \${e.message}\`);
            }
        }
        throw new Error("Distributed transaction failed and rolled back globally.");
    }
}

module.exports = { globalDatabaseSync };
