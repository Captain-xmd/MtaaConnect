# API design

Base path: `/api/v1`. JSON request/response. Bearer Supabase access token for authenticated routes.

## Public
- `GET /health`
- `GET /businesses?county=Migori&town=Rongo&category=...`
- `GET /businesses/:businessId`
- `GET /businesses/:businessId/products`
- `GET /categories`

## Identity
- `GET /me`
- `PATCH /me`
- `POST /business-applications`
- `GET /business-applications/:id`

Authentication is performed by Supabase Auth; API validates the JWT and loads the profile.

## Business and staff
- `POST /businesses`
- `PATCH /businesses/:businessId`
- `POST /businesses/:businessId/staff`
- `PATCH /businesses/:businessId/staff/:membershipId`
- `DELETE /businesses/:businessId/staff/:membershipId`
- `POST /businesses/:businessId/verification-documents`

Business routes require active membership and the relevant permission. Admin approval is a separate platform action.

## Catalogue and inventory
- `POST /businesses/:businessId/products`
- `GET /businesses/:businessId/products`
- `PATCH /businesses/:businessId/products/:productId`
- `POST /businesses/:businessId/products/:productId/stock-adjustments`
- `GET /businesses/:businessId/inventory/movements`

## Checkout and orders
- `POST /checkout/quote`
- `POST /checkout`
- `GET /orders`
- `GET /orders/:orderId`
- `POST /orders/:orderId/accept`
- `POST /orders/:orderId/reject`
- `POST /orders/:orderId/status`
- `POST /orders/:orderId/cancel`

Checkout requires an `Idempotency-Key` header. Server recomputes prices, fees, taxes (if applicable), commissions and stock availability.

## Payments
- `POST /payments/mpesa/stk-push`
- `GET /payments/:paymentId`
- `POST /webhooks/daraja/stk-callback`
- `POST /payments/:paymentId/reconcile` (restricted operational route)

Webhook endpoint must validate the transaction against the pending payment intent and persist callback payload safely. Add provider-specific verification/reconciliation before production.

## Delivery
- `POST /orders/:orderId/delivery`
- `POST /deliveries/:deliveryId/assign-rider`
- `GET /rider/deliveries`
- `POST /deliveries/:deliveryId/events`
- `POST /deliveries/:deliveryId/proof-of-delivery`

Seller-managed delivery requires business permission. Platform-managed dispatch requires dispatch permission. Rider routes expose only assigned jobs.

## Platform administration
- `GET /admin/overview`
- `GET /admin/business-applications`
- `POST /admin/businesses/:businessId/approve`
- `POST /admin/businesses/:businessId/suspend`
- `GET /admin/payments`
- `GET /admin/audit-logs`
- `PATCH /admin/service-areas/:id`

All administrative endpoints require server-verified platform roles and audit logging.

## Standard errors
- `400` validation error
- `401` missing/invalid authentication
- `403` authenticated but not authorized
- `404` resource not found
- `409` idempotency, inventory or state conflict
- `429` rate limit
- `500` unexpected server error

Never return stack traces, secrets, raw provider credentials or internal SQL errors to clients.
