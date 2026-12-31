-- Keep the existing orders table and its history when upgrading a deployment.
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  tracking_code text not null,
  name text not null,
  phone text not null,
  email text not null,
  telegram text not null default '',
  comment text not null default '',
  tier text not null,
  tech text not null,
  discount text not null default '0$',
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'completed', 'rejected')),
  created_at timestamptz not null default now()
);

alter table public.orders
  add column if not exists account_id uuid references auth.users(id) on delete set null,
  add column if not exists reviewed_at timestamptz;

create unique index if not exists portfolio_order_tracking_code_idx
  on public.orders (tracking_code);
create index if not exists portfolio_order_account_idx
  on public.orders (account_id, created_at desc) where account_id is not null;

create table if not exists public.site_settings (
  id integer primary key,
  is_open_for_work boolean not null default true
);

insert into public.site_settings (id, is_open_for_work) values (1, true) on conflict (id) do nothing;

-- Older Supabase projects may have created orders with bigint or UUID IDs.
do $$
declare
  order_id_type text;
begin
  select pg_catalog.format_type(atttypid, atttypmod) into order_id_type
  from pg_catalog.pg_attribute
  where attrelid = 'public.orders'::regclass and attname = 'id' and not attisdropped;

  execute format($sql$
    create table if not exists public.reviews (
      id uuid primary key default gen_random_uuid(),
      order_id %s not null unique references public.orders(id) on delete cascade,
      name text not null,
      rating smallint not null check (rating between 1 and 5),
      comment text not null default '' check (char_length(comment) <= 1000),
      hidden boolean not null default false,
      created_at timestamptz not null default now()
    )
  $sql$, order_id_type);
end;
$$;

create index if not exists portfolio_public_review_idx
  on public.reviews (created_at desc) where hidden = false;

create table if not exists public.phone_challenges (
  id uuid primary key default gen_random_uuid(),
  bot_token text not null unique,
  browser_token text not null,
  phone text not null check (phone ~ '^\+998[0-9]{9}$'),
  purpose text not null check (purpose in ('signup', 'reset')),
  telegram_chat_id bigint,
  verified_at timestamptz,
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '10 minutes')
);

create index if not exists portfolio_challenge_phone_idx
  on public.phone_challenges (phone, purpose, created_at desc);
create index if not exists portfolio_challenge_chat_idx
  on public.phone_challenges (telegram_chat_id, created_at desc)
  where consumed_at is null;

alter table public.orders enable row level security;
alter table public.reviews enable row level security;
alter table public.site_settings enable row level security;
alter table public.phone_challenges enable row level security;
revoke all on public.orders, public.reviews, public.site_settings, public.phone_challenges from public, anon, authenticated;
grant select, insert, update, delete on public.orders, public.reviews, public.site_settings, public.phone_challenges to service_role;

do $$
declare
  order_sequence text := pg_get_serial_sequence('public.orders', 'id');
begin
  if order_sequence is not null then
    execute format('grant usage, select on sequence %s to service_role', order_sequence);
  end if;
end;
$$;

-- Review eligibility and claiming the order are evaluated in one transaction.
create or replace function public.publish_portfolio_review(
  p_account_id uuid,
  p_order_id text,
  p_name text,
  p_rating smallint,
  p_comment text
) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  reviewed_order public.orders%rowtype;
  review_id uuid;
begin
  update public.orders set reviewed_at = now()
  where account_id = p_account_id and id::text = p_order_id
    and status = 'completed' and reviewed_at is null
  returning * into reviewed_order;

  if not found then
    return null;
  end if;

  insert into public.reviews (order_id, name, rating, comment)
  values (reviewed_order.id, p_name, p_rating, p_comment)
  returning id into review_id;
  return review_id;
end;
$$;

-- Supabase Auth stores normalized phone numbers; password reset uses a verified challenge.
create or replace function public.portfolio_phone_account(p_phone text)
returns uuid
language sql
security definer
set search_path = ''
as $$
  select id from auth.users
  where phone in (p_phone, ltrim(p_phone, '+')) and phone_confirmed_at is not null
    and coalesce(email, '') = ''
  limit 1;
$$;

revoke all on function public.publish_portfolio_review(uuid, text, text, smallint, text) from public, anon, authenticated;
grant execute on function public.publish_portfolio_review(uuid, text, text, smallint, text) to service_role;
revoke all on function public.portfolio_phone_account(text) from public, anon, authenticated;
grant execute on function public.portfolio_phone_account(text) to service_role;
