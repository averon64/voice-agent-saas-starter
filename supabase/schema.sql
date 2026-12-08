-- =============================================================================
-- AI Voice Agents SaaS: database schema
--
-- Run this whole file in the Supabase SQL Editor (Dashboard > SQL Editor >
-- New query). It is safe to run again: tables and indexes are only created if
-- missing, and functions, triggers and policies are replaced.
--
-- Access model: every row belongs to a business, and every business belongs to
-- one user (owner_id). Row Level Security lets signed-in users reach only the
-- rows of businesses they own. The anon role gets no table access at all, so
-- public features such as the embeddable widget must go through server code
-- that uses the service role key.
-- =============================================================================


-- ─── Helpers ─────────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;


-- ─── Tables ──────────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 100),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.businesses (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 120),
  industry        text not null default 'receptionist'
                  check (industry in ('receptionist', 'auto_repair', 'restaurant', 'healthcare')),
  description     text,
  phone           text,
  email           text,
  website         text,
  address         text,
  timezone        text not null default 'UTC',
  business_hours  jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.agents (
  id            uuid primary key default gen_random_uuid(),
  business_id   uuid not null references public.businesses (id) on delete cascade,
  name          text not null check (char_length(name) between 1 and 80),
  voice         text not null default 'alloy',
  language      text not null default 'en',
  greeting      text,
  instructions  text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.services (
  id                uuid primary key default gen_random_uuid(),
  business_id       uuid not null references public.businesses (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 120),
  description       text,
  duration_minutes  integer not null default 30 check (duration_minutes > 0),
  price             numeric(10, 2) check (price >= 0),
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table if not exists public.faqs (
  id           uuid primary key default gen_random_uuid(),
  business_id  uuid not null references public.businesses (id) on delete cascade,
  question     text not null check (char_length(question) between 1 and 500),
  answer       text not null check (char_length(answer) between 1 and 2000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.conversations (
  id                uuid primary key default gen_random_uuid(),
  business_id       uuid not null references public.businesses (id) on delete cascade,
  agent_id          uuid references public.agents (id) on delete set null,
  status            text not null default 'active'
                    check (status in ('active', 'completed', 'failed')),
  customer_name     text,
  customer_phone    text,
  transcript        jsonb not null default '[]'::jsonb,
  summary           text,
  started_at        timestamptz not null default now(),
  ended_at          timestamptz,
  duration_seconds  integer check (duration_seconds >= 0),
  created_at        timestamptz not null default now()
);

create table if not exists public.appointments (
  id               uuid primary key default gen_random_uuid(),
  business_id      uuid not null references public.businesses (id) on delete cascade,
  service_id       uuid references public.services (id) on delete set null,
  conversation_id  uuid references public.conversations (id) on delete set null,
  customer_name    text not null check (char_length(customer_name) between 1 and 120),
  customer_phone   text,
  customer_email   text,
  starts_at        timestamptz not null,
  ends_at          timestamptz,
  status           text not null default 'pending'
                   check (status in ('pending', 'confirmed', 'cancelled', 'completed', 'no_show')),
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

create table if not exists public.widgets (
  id               uuid primary key default gen_random_uuid(),
  business_id      uuid not null unique references public.businesses (id) on delete cascade,
  agent_id         uuid references public.agents (id) on delete set null,
  is_active        boolean not null default true,
  position         text not null default 'bottom-right'
                   check (position in ('bottom-right', 'bottom-left')),
  primary_color    text not null default '#22c55e' check (primary_color ~ '^#[0-9a-fA-F]{6}$'),
  launcher_text    text not null default 'Talk to us'
                   check (char_length(launcher_text) between 1 and 40),
  allowed_domains  text[] not null default '{}',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);


-- ─── Indexes ─────────────────────────────────────────────────────────────────

create index if not exists businesses_owner_id_idx           on public.businesses (owner_id);
create index if not exists agents_business_id_idx            on public.agents (business_id);
create index if not exists services_business_id_idx          on public.services (business_id);
create index if not exists faqs_business_id_idx              on public.faqs (business_id);
create index if not exists conversations_business_started_idx on public.conversations (business_id, started_at desc);
create index if not exists conversations_agent_id_idx        on public.conversations (agent_id);
create index if not exists appointments_business_starts_idx  on public.appointments (business_id, starts_at);
create index if not exists appointments_service_id_idx       on public.appointments (service_id);
create index if not exists appointments_conversation_id_idx  on public.appointments (conversation_id);
create index if not exists widgets_agent_id_idx              on public.widgets (agent_id);


-- ─── Keep updated_at current ─────────────────────────────────────────────────

do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'businesses', 'agents', 'services', 'faqs', 'appointments', 'widgets'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format(
      'create trigger set_updated_at before update on public.%I '
      'for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end;
$$;


-- ─── New user: create their profile and business ─────────────────────────────
-- The signup form sends full_name, business_name and industry as user metadata.
-- This runs when the account is created, before the email is confirmed.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta              jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  business_name     text  := left(nullif(btrim(meta ->> 'business_name'), ''), 120);
  business_industry text  := meta ->> 'industry';
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(nullif(btrim(meta ->> 'full_name'), ''), 100));

  if business_name is not null then
    if business_industry is null
       or business_industry not in ('receptionist', 'auto_repair', 'restaurant', 'healthcare') then
      business_industry := 'receptionist';
    end if;

    insert into public.businesses (owner_id, name, industry)
    values (new.id, business_name, business_industry);
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Accounts created before this file was run missed the trigger above: give them their profile and
-- business now, from the same signup details. Users who already have them are left alone.
insert into public.profiles (id, full_name)
select u.id, left(nullif(btrim(u.raw_user_meta_data ->> 'full_name'), ''), 100)
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

insert into public.businesses (owner_id, name, industry)
select
  u.id,
  left(btrim(u.raw_user_meta_data ->> 'business_name'), 120),
  case
    when u.raw_user_meta_data ->> 'industry' in ('receptionist', 'auto_repair', 'restaurant', 'healthcare')
      then u.raw_user_meta_data ->> 'industry'
    else 'receptionist'
  end
from auth.users u
where nullif(btrim(u.raw_user_meta_data ->> 'business_name'), '') is not null
  and not exists (select 1 from public.businesses b where b.owner_id = u.id);


-- ─── Privileges ──────────────────────────────────────────────────────────────
-- Signed-in users get table privileges (Row Level Security below narrows them
-- to their own rows); the anon role gets none.

revoke all on
  public.profiles, public.businesses, public.agents, public.services,
  public.faqs, public.conversations, public.appointments, public.widgets
from anon;

grant select, insert, update, delete on
  public.profiles, public.businesses, public.agents, public.services,
  public.faqs, public.conversations, public.appointments, public.widgets
to authenticated;

grant all on
  public.profiles, public.businesses, public.agents, public.services,
  public.faqs, public.conversations, public.appointments, public.widgets
to service_role;


-- ─── Row Level Security ──────────────────────────────────────────────────────

alter table public.profiles      enable row level security;
alter table public.businesses    enable row level security;
alter table public.agents        enable row level security;
alter table public.services      enable row level security;
alter table public.faqs          enable row level security;
alter table public.conversations enable row level security;
alter table public.appointments  enable row level security;
alter table public.widgets       enable row level security;

-- Profiles: users read and update only their own. Rows come from the trigger above.
drop policy if exists "Users read own profile" on public.profiles;
create policy "Users read own profile" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Businesses: owners have full access to their own, and cannot hand them to someone else.
drop policy if exists "Owners manage their businesses" on public.businesses;
create policy "Owners manage their businesses" on public.businesses
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- All other tables: full access to rows that belong to a business the user owns.
-- WITH CHECK also stops rows from being created in, or moved to, someone else's business.
do $$
declare
  t text;
begin
  foreach t in array array['agents', 'services', 'faqs', 'conversations', 'appointments', 'widgets'] loop
    execute format('drop policy if exists "Owners manage their %1$s" on public.%1$I', t);
    execute format(
      'create policy "Owners manage their %1$s" on public.%1$I for all to authenticated '
      'using (business_id in (select id from public.businesses where owner_id = (select auth.uid()))) '
      'with check (business_id in (select id from public.businesses where owner_id = (select auth.uid())))',
      t
    );
  end loop;
end;
$$;


-- Tell the Supabase API to pick up the new tables straight away.
notify pgrst, 'reload schema';
