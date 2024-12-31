require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { verifyWebhookSignature } = require('./webhook_handler');
const { normalizePayload } = require('./payload_normalizer');
const { globalDatabaseSync } = require('./global_db_sync');

const app = express();
app.use(cors());
// Crucial for signature verification: need raw body
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));

const PORT = process.env.PORT || 3000;

app.post('/webhooks/auth0/user-created', async (req, res) => {
    try {
        // 1. Verify Signature
        const signature = req.headers['x-auth0-signature'];
        const isValid = verifyWebhookSignature(req.rawBody, signature, process.env.WEBHOOK_SECRET || 'mock_secret');
        
        if (!isValid) {
            console.error("❌ Webhook spoofing attempt detected. Invalid signature.");
            return res.status(401).json({ error: 'Unauthorized payload signature' });
        }

        // 2. Normalize Payload using AI
        console.log("🧠 Normalizing IdP payload...");
        const normalizedData = await normalizePayload(req.body);
        
        // 3. 2PC Global DB Sync
        console.log("🌍 Syncing across global databases (US, EU, AP)...");
        await globalDatabaseSync(normalizedData);

        res.status(200).json({ status: "success", normalizedData });

    } catch (error) {
        console.error("❌ Sync failed:", error.message);
        res.status(500).json({ error: "Internal Sync Failure" });
    }
});

app.listen(PORT, () => {
    console.log(\`🔒 Multi-Tenant Auth Sync webhook listening on port \${PORT}\`);
});
