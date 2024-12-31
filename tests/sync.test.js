const { verifyWebhookSignature } = require('../src/webhook_handler');
const { normalizePayload } = require('../src/payload_normalizer');

describe('Security & AI normalizer', () => {
    it('should reject invalid webhook signatures', () => {
        const isValid = verifyWebhookSignature("{}", "bad_sig", "mock_secret");
        expect(isValid).toBe(false);
    });

    it('should normalize chaotic auth0 payload', async () => {
        process.env.OPENAI_API_KEY = 'mock';
        const raw = {
            email: "test@test.com",
            given_name: "John"
        };
        const norm = await normalizePayload(raw);
        expect(norm.first_name).toBe("John");
        expect(norm.tenant_id).toBeDefined();
    });
});
