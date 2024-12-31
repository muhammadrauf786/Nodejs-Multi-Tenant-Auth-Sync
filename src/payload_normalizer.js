const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'mock',
});

async function normalizePayload(rawPayload) {
    if (process.env.OPENAI_API_KEY === 'mock' || !process.env.OPENAI_API_KEY) {
        // Mock fallback
        return {
            tenant_id: rawPayload.app_metadata?.tenant || "default_tenant",
            email: rawPayload.email || rawPayload.user_email,
            first_name: rawPayload.given_name || rawPayload.firstName || "Unknown",
            last_name: rawPayload.family_name || rawPayload.lastName || "Unknown"
        };
    }

    const systemPrompt = \`You are an IAM Data Normalizer.
    The user will provide a raw JSON payload from an Identity Provider (like Auth0 or Cognito).
    Extract and map the fields strictly into this schema:
    {
      "tenant_id": string,
      "email": string,
      "first_name": string,
      "last_name": string
    }
    If a field is missing, infer it from others (e.g. split 'name' into first/last) or default to "Unknown".
    Return ONLY JSON.\`;

    try {
        const response = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            response_format: { type: "json_object" },
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: JSON.stringify(rawPayload) }
            ],
            temperature: 0.1,
        });

        const content = response.choices[0].message.content || "{}";
        return JSON.parse(content);
    } catch (error) {
        throw new Error(\`AI Normalization Failed: \${error.message}\`);
    }
}

module.exports = { normalizePayload };
