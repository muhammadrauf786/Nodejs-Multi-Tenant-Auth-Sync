# Node.js Multi-Tenant Auth Sync

An Identity Access Management (IAM) microservice acting as a webhook listener for Auth0 / AWS Cognito. When a new multi-tenant user registers, this script intelligently parses the payload using AI (normalizing schema differences) and securely synchronizes the user's data across multiple global PostgreSQL databases utilizing a Two-Phase Commit approach.

## Features
- **Webhook Security:** Cryptographically verifies incoming payloads using a symmetric webhook secret.
- **AI Payload Normalizer:** Handles messy data from various IdPs, coercing keys like \`given_name\` or \`firstName\` into a standardized \`first_name\` column.
- **Global DB Sync (2PC):** Uses Node.js to connect to US, EU, and AP databases simultaneously. If the EU database is down, the entire transaction is rolled back safely across all regions to prevent ghost users.

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Define Environment Variables:
   ```
   WEBHOOK_SECRET=your_auth0_secret
   OPENAI_API_KEY=...
   ```
3. Run the microservice:
   ```bash
   npm start
   ```

**Author:** Muhammad Rauf
