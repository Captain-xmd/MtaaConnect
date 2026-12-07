# API module implementation order

Create NestJS modules for `auth`, `profiles`, `businesses`, `catalogue`, `inventory`, `checkout`, `orders`, `payments`, `deliveries`, `subscriptions`, `admin` and `notifications`.

Recommended request pipeline:
1. Supabase JWT authentication guard.
2. DTO validation.
3. Resource ownership / membership authorization.
4. Domain service.
5. Database transaction using server-only Supabase/Postgres access.
6. Audit log and event publication.

Do not implement privileged database writes directly in controllers.
