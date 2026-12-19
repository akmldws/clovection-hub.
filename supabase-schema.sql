
-- Clovection Hub 2.0 — Supabase foundation
-- Run in Supabase SQL Editor after creating a new project.
create extension if not exists pgcrypto;

create type public.app_role as enum ('customer','vendor','admin');
create type public.vendor_status as enum ('pending','under_review','verified','rejected','suspended');
create type public.rfq_status as enum ('open','quoted','awarded','closed','cancelled');
create type public.order_status as enum ('confirmed','material_preparation','production_started','production_progress','quality_control','ready_to_ship','completed','cancelled','disputed');
create type public.payment_status as enum ('unpaid','pending','paid','failed','refunded','disputed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'customer',
  full_name text not null default '',
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.vendor_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  business_name text not null,
  description text,
  city text,
  address text,
  categories text[] not null default '{}',
  production_capacity integer,
  moq integer,
  status public.vendor_status not null default 'pending',
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendor_profiles(user_id),
  name text not null,
  category text not null,
  description text,
  base_price numeric(14,2) not null check (base_price >= 0),
  moq integer not null default 1 check (moq > 0),
  lead_time_days integer,
  is_customizable boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.rfqs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id),
  title text not null,
  category text not null,
  quantity integer not null check (quantity > 0),
  specifications jsonb not null default '{}',
  delivery_location text,
  deadline date,
  attachment_path text,
  status public.rfq_status not null default 'open',
  created_at timestamptz not null default now()
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references public.rfqs(id) on delete cascade,
  vendor_id uuid not null references public.vendor_profiles(user_id),
  unit_price numeric(14,2) not null check (unit_price >= 0),
  production_days integer,
  notes text,
  valid_until date,
  status text not null default 'submitted' check (status in ('submitted','accepted','rejected','revision_requested','expired')),
  created_at timestamptz not null default now(),
  unique(rfq_id,vendor_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique not null,
  customer_id uuid not null references public.profiles(id),
  vendor_id uuid not null references public.vendor_profiles(user_id),
  quotation_id uuid references public.quotations(id),
  product_id uuid references public.products(id),
  quantity integer not null check (quantity > 0),
  vendor_subtotal numeric(14,2) not null check (vendor_subtotal >= 0),
  management_fee_rate numeric(5,2) not null default 2.00 check (management_fee_rate >= 0 and management_fee_rate <= 100),
  management_fee_amount numeric(14,2) not null check (management_fee_amount >= 0),
  customer_total numeric(14,2) not null check (customer_total >= 0),
  agreed_specifications jsonb not null default '{}',
  status public.order_status not null default 'confirmed',
  created_at timestamptz not null default now()
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id),
  payment_method text,
  provider_reference text,
  amount numeric(14,2) not null check (amount >= 0),
  status public.payment_status not null default 'unpaid',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.production_updates (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  note text,
  evidence_path text,
  created_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id),
  customer_id uuid not null references public.profiles(id),
  vendor_id uuid not null references public.vendor_profiles(user_id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table public.platform_settings (
  setting_key text primary key,
  setting_value jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.platform_settings(setting_key,setting_value)
values ('management_fee_rate','2'::jsonb)
on conflict (setting_key) do nothing;

-- Automatically create a customer profile for each new auth user.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''),
          case when new.raw_user_meta_data->>'role' = 'vendor' then 'vendor'::public.app_role else 'customer'::public.app_role end);
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.vendor_profiles enable row level security;
alter table public.products enable row level security;
alter table public.rfqs enable row level security;
alter table public.quotations enable row level security;
alter table public.orders enable row level security;
alter table public.transactions enable row level security;
alter table public.production_updates enable row level security;
alter table public.reviews enable row level security;
alter table public.platform_settings enable row level security;

-- Profiles: users can read/update only their own profile.
create policy "profile read own" on public.profiles for select to authenticated using (id = auth.uid());
create policy "profile update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Verified vendor public profiles; vendor can manage own profile.
create policy "vendors public verified" on public.vendor_profiles for select using (status = 'verified' or user_id = auth.uid());
create policy "vendor insert own" on public.vendor_profiles for insert to authenticated with check (user_id = auth.uid());
create policy "vendor update own pending" on public.vendor_profiles for update to authenticated using (user_id = auth.uid() and status in ('pending','rejected')) with check (user_id = auth.uid());

create policy "published products public" on public.products for select using (is_published = true or vendor_id = auth.uid());
create policy "vendor create product" on public.products for insert to authenticated with check (vendor_id = auth.uid());
create policy "vendor update product" on public.products for update to authenticated using (vendor_id = auth.uid()) with check (vendor_id = auth.uid());

create policy "customer manages own rfqs" on public.rfqs for all to authenticated using (customer_id = auth.uid()) with check (customer_id = auth.uid());
create policy "vendor sees open rfqs" on public.rfqs for select to authenticated using (status = 'open');
create policy "vendor manages own quotations" on public.quotations for all to authenticated using (vendor_id = auth.uid()) with check (vendor_id = auth.uid());
create policy "customer sees quotations for own rfqs" on public.quotations for select to authenticated using (
  exists(select 1 from public.rfqs r where r.id = rfq_id and r.customer_id = auth.uid())
);
create policy "order parties read" on public.orders for select to authenticated using (customer_id = auth.uid() or vendor_id = auth.uid());
create policy "customer creates own orders" on public.orders for insert to authenticated with check (customer_id = auth.uid());
create policy "transaction parties read" on public.transactions for select to authenticated using (
  exists(select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or o.vendor_id = auth.uid()))
);
create policy "production parties read" on public.production_updates for select to authenticated using (
  exists(select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or o.vendor_id = auth.uid()))
);
create policy "vendor creates production update" on public.production_updates for insert to authenticated with check (
  created_by = auth.uid() and exists(select 1 from public.orders o where o.id = order_id and o.vendor_id = auth.uid())
);
create policy "reviews public read" on public.reviews for select using (true);
create policy "customer creates own review" on public.reviews for insert to authenticated with check (customer_id = auth.uid());
create policy "settings readable" on public.platform_settings for select to authenticated using (setting_key = 'management_fee_rate');

-- Important: Admin-only operations and payment-provider webhooks must be implemented
-- through trusted server-side functions with service-role credentials, never browser code.
