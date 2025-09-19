-- Supabase schema for Sooper.Trading
-- Run this in Supabase SQL editor

-- Profiles table stores core user data mirrored from Better Auth
create table if not exists public.profiles (
  id text primary key,
  email text,
  name text,
  image text,
  reddit_id text,
  reddit_name text,
  role text not null default 'user',
  is_approved boolean not null default false,
  approved_at timestamptz,
  metadata jsonb,
  updated_at timestamptz not null default now()
);

-- Ensure new columns exist on existing deployments
alter table public.profiles
  add column if not exists role text not null default 'user',
  add column if not exists is_approved boolean not null default false,
  add column if not exists approved_at timestamptz;

-- Memberships captures current plan/trial per user (1 row per user)
create table if not exists public.memberships (
  user_id text primary key references public.profiles(id) on delete cascade,
  plan_id text,
  status text not null default 'active',
  trial_end timestamptz,
  metadata jsonb,
  updated_at timestamptz not null default now()
);

-- Subscriptions captures external provider subscription state (1 row per user)
create table if not exists public.subscriptions (
  user_id text primary key references public.profiles(id) on delete cascade,
  provider text, -- e.g., stripe
  subscription_id text,
  status text not null default 'active',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  metadata jsonb,
  updated_at timestamptz not null default now()
);

-- Enable RLS (service role bypasses RLS automatically)
alter table public.profiles enable row level security;
alter table public.memberships enable row level security;
alter table public.subscriptions enable row level security;

-- Example policies (optional): allow authenticated users to read their own records
-- Recreate policies idempotently (CREATE POLICY does not support IF NOT EXISTS)
drop policy if exists "Read own profile" on public.profiles;
create policy "Read own profile" on public.profiles
  for select using (auth.uid()::text = id);

drop policy if exists "Read own membership" on public.memberships;
create policy "Read own membership" on public.memberships
  for select using (auth.uid()::text = user_id);

drop policy if exists "Read own subscription" on public.subscriptions;
create policy "Read own subscription" on public.subscriptions
  for select using (auth.uid()::text = user_id);

-- Writes are done via service role from the server API, so no additional write policies needed.