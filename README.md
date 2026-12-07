# MtaaConnect

Multi-vendor marketplace and business-management platform for an initial launch in Rongo and Migori, with a path to nationwide expansion.

## Monorepo
- `apps/web`: Next.js customer, seller and admin web application
- `apps/mobile`: Expo React Native Android application
- `apps/api`: NestJS API
- `supabase/migrations`: PostgreSQL schema, indexes, RLS policies and helper functions
- `packages/shared`: shared TypeScript types and validation contracts

## Architecture and security
The browser and mobile app call the NestJS API. The API validates the Supabase access token, checks authorization, and performs privileged operations using server-side credentials. Never expose `SUPABASE_SERVICE_ROLE_KEY`, Daraja secrets, or other server secrets in client code.

For production, add rate limiting, request validation, structured logging, monitoring, backups, webhook signature/verification controls, idempotency, and security review. The included scaffold is a starting point, not a production-certified payment or marketplace system.

## Prerequisites
- Node.js 20+
- npm
- Supabase project
- Expo development environment for Android
- Safaricom Daraja sandbox credentials for payment testing

## Environment setup
1. Copy `.env.example` to `.env` in `apps/api`.
2. Fill in Supabase URL, anon key and service-role key on the server only.
3. Configure Daraja sandbox values only when ready to implement/test payments.
4. Apply `supabase/migrations/0001_initial_schema.sql` to a new Supabase project using its SQL Editor or Supabase CLI.
5. Install dependencies in each app using the README in that directory.

## Suggested local development
Run each app in its own terminal:
- API: `cd apps/api && npm install && npm run start:dev`
- Web: `cd apps/web && npm install && npm run dev`
- Mobile: `cd apps/mobile && npm install && npx expo start`

The API scaffold exposes `GET /health`. Implement modules incrementally using `docs/API_DESIGN.md`.

## MVP-to-full-platform implementation sequence
1. Supabase project, schema, RLS and auth integration.
2. Profiles, business registration, business verification and staff roles.
3. Catalogue, categories, product images and inventory.
4. Cart, checkout, multi-vendor order splitting and order state machine.
5. Daraja STK Push, callback verification, payment reconciliation and refunds.
6. Business-managed and platform-managed delivery workflows.
7. Seller POS, reports, subscriptions, commissions and admin moderation.
8. Mobile push notifications, offline-safe catalogue caching and sync.
9. Security testing, load testing, backups and production launch.

## Important marketplace decisions
- Money is stored as integer Kenyan cents? No: this project stores KES as integer whole shillings (`bigint`) for prices and amounts. If sub-shilling precision is required later, migrate deliberately.
- A checkout can contain products from multiple sellers. The backend should create one parent checkout/order group and separate seller orders; do not assume one seller per cart.
- A payment callback is not trusted solely because it reaches the endpoint. Verify expected merchant reference, amount, phone, transaction state and idempotency before marking an order paid.
- Do not implement a stored-value wallet or hold customer funds unless the relevant legal and payment-provider requirements have been reviewed.
- Platform-managed delivery is represented separately from seller-managed delivery; dispatch, rider assignment and proof of delivery are auditable.

## Publishing to GitHub
Never commit real secrets. `.env` files are git-ignored; only `.env.example` files are committed. If a secret (especially `SUPABASE_SERVICE_ROLE_KEY`) is ever pushed by mistake, rotate it in the Supabase dashboard immediately.
