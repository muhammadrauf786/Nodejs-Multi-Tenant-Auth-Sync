# Node.js Multi-Tenant Auth Sync: Identity Sketch

Node.js sketch for an Auth0 and Cognito style webhook listener that normalizes a new user payload and writes it to PostgreSQL databases in three regions.

Full write-up: https://muhammadrauf.com/multi-tenant-auth-sync-webhook-postgresql-nodejs/

## Honest scope, read first

Checked on 2026-12-27 by static trace of the complete repository. The entry point, database sync module, and payload normalizer contain escaped template literals and cannot load as committed. Only the webhook signature helper is clean. The test imports the broken normalizer, and the package test script runs Jest style tests directly with Node instead of Jest. There is no lockfile. Dependencies were not installed, and the server, identity providers, databases, model, and tests were not run.

Do not use this sketch for real identity provisioning yet. It handles user creation only: no update, disable, delete, deprovisioning, tenant move, ordering, or reconciliation path exists, so departed users remain in every region. When the webhook secret is missing, a known mock secret and mock signature are accepted. The header and signature format are invented, with no replay protection, body limit, rate limit, or key rotation. Tenant comes from payload metadata or model inference, with a shared default tenant fallback and no tenant registry check. No stable provider subject ID, event ID, or schema validation is stored. The model receives the complete raw payload and its JSON is trusted without validation. Database writes are sequential local transactions, not two phase commit: earlier regions stay committed when a later region fails, mock regions write nowhere while reporting success, and duplicate webhook delivery has no idempotency handling.

## What exists

- Express webhook route definition for user creation
- HMAC SHA-256 signature helper with timing safe comparison
- Mock field mapper for a few payload spellings
- Model normalization path with unvalidated JSON
- Sequential regional PostgreSQL insert definition
- Jest style signature and normalizer test

## Installation

```bash
git clone https://github.com/muhammadrauf786/Nodejs-Multi-Tenant-Auth-Sync.git
cd Nodejs-Multi-Tenant-Auth-Sync
npm install
npm start
```

Node.js 18 or newer is the intended baseline. The documented start command will fail until source syntax is repaired, and real provider contracts still need implementation.

## Safer workflow

1. Repair syntax, test runner, and lockfile, and fail startup on missing secrets.
2. Implement provider specific deterministic mappers with schema validation.
3. Verify real provider signatures with replay protection and key rotation.
4. Store events in an inbox for idempotent replay and ordering checks.
5. Handle create, update, disable, delete, and tenant move.
6. Write through an outbox and regional workers with retries and reconciliation.

## Testing

Needed coverage: clean startup, Jest runner, missing secret failure, signature replay, provider fixtures, tenant isolation, duplicate delivery, out of order events, deprovisioning, partial regional failure, mock labelling, and model output rejection.

## Limitations

- Entry point, sync module, and normalizer cannot load, wrong test runner, no lockfile
- Create only, no update, disable, delete, deprovisioning, or reconciliation
- Known mock signature accepted when secret is missing, invented header format
- Tenant from payload or model, shared default tenant, no subject or event ID
- Raw personal data sent to model, returned JSON unvalidated
- Sequential commits are not two phase commit, mock success writes nowhere
- No idempotency, ordering, queue, retry, dead letter, or audit trail

## Contributing

See CONTRIBUTING.md. Synthetic identity data only.

## License

MIT License. See the `LICENSE` file for details. Copyright holder Muhammad Rauf as stated in that file.

Maintainer: Muhammad Rauf. Related AI automation work: https://muhammadrauf.com/ai-solutions/
