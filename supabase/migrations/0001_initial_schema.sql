-- MtaaConnect initial schema for Supabase PostgreSQL.
-- Apply to a fresh project. Review policies and test with separate user accounts before production.

create extension if not exists pgcrypto;

create type public.platform_role as enum
  ('customer','platform_admin','super_admin','support_agent','rider');
create type public.business_status as enum
  ('pending','active','rejected','suspended');
create type public.business_member_role as enum
  ('owner','manager','catalogue_manager','order_manager','finance_viewer','delivery_manager');
create type public.product_status as enum ('draft','active','archived');
create type public.delivery_mode as enum ('seller_managed','platform_managed');
create type public.order_status as enum
  ('pending_payment','paid','accepted','processing','ready_for_dispatch',
   'out_for_delivery','delivered','payment_failed','cancelled','rejected',
   'refund_pending','refunded','delivery_failed');
create type public.payment_status as enum
  ('initiated','pending','succeeded','failed','cancelled','refunded','partially_refunded');
create type public.delivery_status as enum
  ('pending','assigned','picked_up','in_transit','delivered','failed','cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  preferred_language text not null default 'en' check (preferred_language in ('en','sw')),
  platform_role public.platform_role not null default 'customer',
  county text,
  sub_county text,
  town text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.service_areas (
  id uuid primary key default gen_random_uuid(),
  county text not null,
  sub_county text,
  town text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  name text not null,
  slug text not null unique,
  description text,
  phone text not null,
  email text,
  category text,
  status public.business_status not null default 'pending',
  county text not null default 'Migori',
  sub_county text,
  town text not null default 'Rongo',
  address_text text,
  latitude double precision,
  longitude double precision,
  delivery_mode public.delivery_mode not null default 'seller_managed',
  logo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.business_members (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role public.business_member_role not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  parent_id uuid references public.categories(id),
  is_active boolean not null default true
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  category_id uuid references public.categories(id),
  name text not null,
  description text,
  sku text,
  price_kes bigint not null check (price_kes >= 0),
  compare_at_price_kes bigint check (compare_at_price_kes is null or compare_at_price_kes >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  status public.product_status not null default 'draft',
  image_urls text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_id, sku)
);

create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  product_id uuid not null references public.products(id),
  changed_by uuid references public.profiles(id),
  quantity_delta integer not null check (quantity_delta <> 0),
  reason text not null,
  reference_type text,
  reference_id uuid,
  created_at timestamptz not null default now()
);

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text,
  recipient_name text not null,
  recipient_phone text not null,
  county text not null,
  sub_county text,
  town text not null,
  address_text text not null,
  latitude double precision,
  longitude double precision,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.checkout_groups (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  idempotency_key text not null,
  currency text not null default 'KES' check (currency = 'KES'),
  subtotal_kes bigint not null default 0 check (subtotal_kes >= 0),
  delivery_total_kes bigint not null default 0 check (delivery_total_kes >= 0),
  grand_total_kes bigint not null default 0 check (grand_total_kes >= 0),
  created_at timestamptz not null default now(),
  unique (customer_id, idempotency_key)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  checkout_group_id uuid not null references public.checkout_groups(id),
  business_id uuid not null references public.businesses(id),
  customer_id uuid not null references public.profiles(id),
  address_id uuid references public.addresses(id),
  status public.order_status not null default 'pending_payment',
  delivery_mode public.delivery_mode not null,
  subtotal_kes bigint not null check (subtotal_kes >= 0),
  delivery_fee_kes bigint not null default 0 check (delivery_fee_kes >= 0),
  commission_kes bigint not null default 0 check (commission_kes >= 0),
  seller_net_kes bigint not null default 0 check (seller_net_kes >= 0),
  customer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_name_snapshot text not null,
  sku_snapshot text,
  unit_price_kes bigint not null check (unit_price_kes >= 0),
  quantity integer not null check (quantity > 0),
  line_total_kes bigint not null check (line_total_kes >= 0)
);

create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  changed_by uuid references public.profiles(id),
  old_status public.order_status,
  new_status public.order_status not null,
  note text,
  created_at timestamptz not null default now()
);

create table public.payment_intents (
  id uuid primary key default gen_random_uuid(),
  checkout_group_id uuid not null references public.checkout_groups(id),
  customer_id uuid not null references public.profiles(id),
  provider text not null default 'daraja',
  merchant_request_id text,
  checkout_request_id text unique,
  account_reference text not null,
  phone_number text not null,
  amount_kes bigint not null check (amount_kes > 0),
  status public.payment_status not null default 'initiated',
  provider_receipt text unique,
  provider_result_code text,
  provider_result_description text,
  callback_payload jsonb,
  idempotency_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, idempotency_key)
);

create table public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id),
  order_id uuid references public.orders(id),
  payment_intent_id uuid references public.payment_intents(id),
  entry_type text not null check (entry_type in
    ('sale','commission','seller_payable','refund','delivery_fee','adjustment')),
  amount_kes bigint not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table public.delivery_jobs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id),
  business_id uuid not null references public.businesses(id),
  mode public.delivery_mode not null,
  status public.delivery_status not null default 'pending',
  rider_id uuid references public.profiles(id),
  delivery_fee_kes bigint not null default 0 check (delivery_fee_kes >= 0),
  pickup_note text,
  dropoff_note text,
  assigned_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.delivery_events (
  id uuid primary key default gen_random_uuid(),
  delivery_job_id uuid not null references public.delivery_jobs(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  status public.delivery_status not null,
  note text,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  business_id uuid not null references public.businesses(id),
  customer_id uuid not null references public.profiles(id),
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (order_id, customer_id)
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price_kes bigint not null default 0 check (price_kes >= 0),
  billing_period text not null check (billing_period in ('monthly','annually')),
  features jsonb not null default '{}'::jsonb,
  is_active boolean not null default true
);

create table public.business_subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id),
  plan_id uuid not null references public.subscription_plans(id),
  status text not null default 'pending',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index businesses_location_idx on public.businesses(county, sub_county, town);
create index businesses_status_idx on public.businesses(status);
create index products_business_status_idx on public.products(business_id, status);
create index products_category_idx on public.products(category_id);
create index orders_customer_created_idx on public.orders(customer_id, created_at desc);
create index orders_business_status_idx on public.orders(business_id, status);
create index delivery_rider_status_idx on public.delivery_jobs(rider_id, status);
create index notifications_user_created_idx on public.notifications(user_id, created_at desc);

-- Helper functions used by RLS. Security definer avoids recursive policy evaluation.
create or replace function public.is_platform_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.platform_role in ('platform_admin','super_admin')
  );
$$;

create or replace function public.is_business_member(target_business uuid)
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.business_members bm
    where bm.business_id = target_business
      and bm.user_id = auth.uid()
      and bm.is_active = true
  );
$$;

alter table public.profiles enable row level security;
alter table public.service_areas enable row level security;
alter table public.businesses enable row level security;
alter table public.business_members enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.addresses enable row level security;
alter table public.checkout_groups enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payment_intents enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.delivery_jobs enable row level security;
alter table public.delivery_events enable row level security;
alter table public.reviews enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.business_subscriptions enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: users can read/update their own profile. Admin access is explicit.
create policy "profile read self or admin" on public.profiles
for select using (id = auth.uid() or public.is_platform_admin());
create policy "profile update self" on public.profiles
for update using (id = auth.uid()) with check (id = auth.uid());

-- Prevent users from promoting themselves by changing platform_role.
create or replace function public.prevent_platform_role_escalation()
returns trigger language plpgsql security definer
set search_path = public
as $$
begin
  if new.platform_role is distinct from old.platform_role
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'platform role changes must be performed by an authorized server administrator';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_platform_role
before update on public.profiles
for each row execute function public.prevent_platform_role_escalation();

-- Public marketplace visibility is limited to active businesses/products.
create policy "active businesses readable" on public.businesses
for select using (status = 'active' or owner_id = auth.uid()
  or public.is_business_member(id) or public.is_platform_admin());
create policy "business owner creates" on public.businesses
for insert with check (owner_id = auth.uid());
-- Business profile mutations are performed through the API after role/permission checks.
-- Do not grant broad client-side UPDATE access to every business member.

create policy "members read own memberships" on public.business_members
for select using (user_id = auth.uid() or public.is_business_member(business_id) or public.is_platform_admin());

create policy "active categories readable" on public.categories
for select using (is_active = true or public.is_platform_admin());

create policy "active products readable" on public.products
for select using (
  status = 'active'
  or public.is_business_member(business_id)
  or public.is_platform_admin()
);
-- Product writes are performed through the API after checking catalogue permissions.

create policy "inventory members read" on public.inventory_movements
for select using (public.is_business_member(business_id) or public.is_platform_admin());

create policy "addresses owner access" on public.addresses
for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "checkout owner read" on public.checkout_groups
for select using (customer_id = auth.uid() or public.is_platform_admin());

create policy "orders customer or business read" on public.orders
for select using (customer_id = auth.uid() or public.is_business_member(business_id)
  or public.is_platform_admin());

create policy "order items via parent order" on public.order_items
for select using (exists (
  select 1 from public.orders o where o.id = order_id
  and (o.customer_id = auth.uid() or public.is_business_member(o.business_id)
       or public.is_platform_admin())
));

create policy "order history via parent" on public.order_status_history
for select using (exists (
  select 1 from public.orders o where o.id = order_id
  and (o.customer_id = auth.uid() or public.is_business_member(o.business_id)
       or public.is_platform_admin())
));

create policy "payment owner read" on public.payment_intents
for select using (customer_id = auth.uid() or public.is_platform_admin());

create policy "ledger admin read" on public.ledger_entries
for select using (public.is_platform_admin());

create policy "delivery customer business rider read" on public.delivery_jobs
for select using (
  rider_id = auth.uid()
  or exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid())
  or public.is_business_member(business_id)
  or public.is_platform_admin()
);

create policy "delivery events visible to related parties" on public.delivery_events
for select using (exists (
  select 1 from public.delivery_jobs d
  join public.orders o on o.id = d.order_id
  where d.id = delivery_job_id and
  (d.rider_id = auth.uid() or o.customer_id = auth.uid()
   or public.is_business_member(d.business_id) or public.is_platform_admin())
));

create policy "reviews readable" on public.reviews
for select using (true);
create policy "customer creates own review" on public.reviews
for insert with check (customer_id = auth.uid());

create policy "active plans readable" on public.subscription_plans
for select using (is_active = true or public.is_platform_admin());

create policy "business subscription visible" on public.business_subscriptions
for select using (public.is_business_member(business_id) or public.is_platform_admin());

create policy "notifications owner access" on public.notifications
for select using (user_id = auth.uid());
create policy "notifications owner updates" on public.notifications
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "audit logs admin read" on public.audit_logs
for select using (public.is_platform_admin());

create policy "service areas active readable" on public.service_areas
for select using (is_active = true or public.is_platform_admin());

-- No client insert/update policies are intentionally provided for orders, payment intents,
-- ledger entries, delivery assignment, audit logs or privileged membership changes.
-- Those writes must be performed by authenticated server-side domain services.
