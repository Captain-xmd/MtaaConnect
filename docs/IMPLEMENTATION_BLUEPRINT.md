# MtaaConnect implementation blueprint

## Product roles
- `customer`: discovers businesses, places orders, pays and reviews.
- `business_owner`: owns one or more business profiles and manages them.
- `business_staff`: access is scoped to an assigned business and permission set.
- `rider`: sees only assigned deliveries and delivery-relevant customer details.
- `support_agent`: handles support cases with limited access.
- `platform_admin`: platform-wide operational access.
- `super_admin`: manages platform administrators and sensitive platform settings.

Roles must be checked on the server. A client-side role flag is only a presentation hint.

## Launch geography
Initial service area: Rongo and Migori County. Store county, sub-county, town and optional map coordinates on business and delivery addresses. Do not hard-code the launch region into database constraints; maintain service-area configuration so additional counties can be enabled without schema changes.

## Core modules
1. Identity and profiles
2. Business onboarding and verification
3. Staff membership and permission grants
4. Categories, products, variants and media
5. Inventory and stock movements
6. Cart and checkout
7. Parent checkout and seller-specific orders
8. Payment intents and M-Pesa transactions
9. Delivery jobs, riders and tracking events
10. Reviews, support and disputes
11. Subscription plans and invoices
12. Commission rules and ledger entries
13. Notifications and audit logs
14. Platform configuration and analytics

## Order lifecycle
`pending_payment -> paid -> accepted -> processing -> ready_for_dispatch -> out_for_delivery -> delivered`

Alternative terminal/exception states: `payment_failed`, `cancelled`, `rejected`, `refund_pending`, `refunded`, `delivery_failed`.

Only server-side domain services should transition orders. Validate allowed transitions and record each transition in `order_status_history`.

## Multi-vendor checkout
At checkout, the API must:
1. Recalculate all prices from the database (never trust client totals).
2. Verify product availability and seller status.
3. Group cart lines by business.
4. Create a checkout group and one seller order per business in a database transaction.
5. Reserve/decrement stock using concurrency-safe SQL.
6. Create a payment intent with an idempotency key.
7. Initiate Daraja STK Push from the backend.
8. Confirm payment only after verified callback/reconciliation.
9. Release reservations on payment timeout/failure according to a scheduled policy.

## Delivery modes
- `seller_managed`: seller assigns its own delivery staff and owns the fulfilment workflow.
- `platform_managed`: platform dispatch assigns an approved rider.
- Store delivery fee, payer, assigned rider, delivery status, tracking events and proof-of-delivery metadata.
- Rider access must be restricted to active assignments.

## Financial model
- Store order line snapshots of product name, SKU and unit price.
- Store payment provider references and immutable transaction records.
- Calculate commission on the server using a versioned commission rule.
- Use append-only ledger entries for commission, seller payable and refunds.
- Reconcile Daraja transactions against provider statements.
- Do not treat a payment callback as proof of settlement to a seller.

## Non-functional requirements
- HTTPS everywhere.
- Strong server-side authorization and tenant isolation.
- Supabase RLS enabled on all exposed tables.
- Service-role key only in API secrets.
- Idempotent payment callbacks and checkout requests.
- Database transactions for checkout and inventory.
- Audit logs for privileged actions.
- Rate limiting and abuse protection.
- Data minimization, consent and retention controls.
- Automated backups and tested restore procedure.
- Accessibility, responsive design and English/Kiswahili localization.
