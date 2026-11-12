begin;

create table if not exists public.maquirent_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.maquirent_site (
  id text primary key default 'main' check (id = 'main'),
  payload jsonb not null check (
    jsonb_typeof(payload) = 'object'
    and jsonb_typeof(payload -> 'products') = 'array'
    and jsonb_typeof(payload -> 'categories') = 'array'
    and jsonb_typeof(payload -> 'contact') = 'object'
    and jsonb_typeof(payload -> 'home') = 'object'
    and jsonb_typeof(payload -> 'llantra') = 'object'
  ),
  revision bigint not null default 1,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.maquirent_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 100),
  phone text not null check (char_length(phone) between 8 and 25),
  email text not null check (char_length(email) <= 254),
  service text not null check (char_length(service) between 2 and 100),
  location text not null check (char_length(location) between 2 and 200),
  message text not null check (char_length(message) between 10 and 3000),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  ip_hash text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now()
);
create index if not exists maquirent_inquiries_rate_idx on public.maquirent_inquiries (ip_hash, created_at);
create index if not exists maquirent_inquiries_created_idx on public.maquirent_inquiries (created_at desc);

alter table public.maquirent_admins enable row level security;
alter table public.maquirent_site enable row level security;
alter table public.maquirent_inquiries enable row level security;

create or replace function public.is_maquirent_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.maquirent_admins where user_id = (select auth.uid())); $$;

drop policy if exists maquirent_admins_self on public.maquirent_admins;
drop policy if exists maquirent_site_admin_select on public.maquirent_site;
drop policy if exists maquirent_site_admin_update on public.maquirent_site;
drop policy if exists maquirent_inquiries_admin_select on public.maquirent_inquiries;
drop policy if exists maquirent_inquiries_admin_update on public.maquirent_inquiries;

create policy maquirent_admins_self on public.maquirent_admins for select to authenticated
using (user_id = (select auth.uid()));
create policy maquirent_site_admin_select on public.maquirent_site for select to authenticated
using ((select public.is_maquirent_admin()));
create policy maquirent_site_admin_update on public.maquirent_site for update to authenticated
using ((select public.is_maquirent_admin())) with check ((select public.is_maquirent_admin()));
create policy maquirent_inquiries_admin_select on public.maquirent_inquiries for select to authenticated
using ((select public.is_maquirent_admin()));
create policy maquirent_inquiries_admin_update on public.maquirent_inquiries for update to authenticated
using ((select public.is_maquirent_admin())) with check ((select public.is_maquirent_admin()));

revoke all on public.maquirent_admins, public.maquirent_site, public.maquirent_inquiries from anon, authenticated;
grant select on public.maquirent_admins to authenticated;
grant select, update on public.maquirent_site, public.maquirent_inquiries to authenticated;
grant all on public.maquirent_admins, public.maquirent_site, public.maquirent_inquiries to service_role;
revoke all on function public.is_maquirent_admin() from public;
grant execute on function public.is_maquirent_admin() to anon, authenticated, service_role;

-- Public reads return only visible catalog entries. Unpublished entries never leave the database.
create or replace function public.get_maquirent_site()
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare doc public.maquirent_site; visible_products jsonb;
begin
  select * into doc from public.maquirent_site where id = 'main';
  if not found then return null; end if;
  if public.is_maquirent_admin() then
    return jsonb_build_object('data', doc.payload, 'revision', doc.revision);
  end if;
  select coalesce(jsonb_agg(product), '[]'::jsonb) into visible_products
  from jsonb_array_elements(doc.payload -> 'products') as product
  where product -> 'active' = 'true'::jsonb;
  return jsonb_build_object('data', doc.payload || jsonb_build_object('products', visible_products), 'revision', doc.revision);
end;
$$;
revoke all on function public.get_maquirent_site() from public;
grant execute on function public.get_maquirent_site() to anon, authenticated, service_role;

create or replace function public.save_maquirent_site(document jsonb, expected_revision bigint)
returns bigint language plpgsql security invoker set search_path = ''
as $$
declare next_revision bigint;
begin
  if not public.is_maquirent_admin() then raise insufficient_privilege using message = 'Not authorized'; end if;
  update public.maquirent_site set payload = document, revision = revision + 1,
    updated_at = now(), updated_by = auth.uid()
  where id = 'main' and revision = expected_revision returning revision into next_revision;
  if next_revision is null then raise exception 'Content has changed' using errcode = '40001'; end if;
  return next_revision;
end;
$$;
revoke all on function public.save_maquirent_site(jsonb, bigint) from public;
grant execute on function public.save_maquirent_site(jsonb, bigint) to authenticated;

-- Only the server can submit enquiries. The transaction lock makes the rate limit atomic.
create or replace function public.submit_maquirent_inquiry(inquiry jsonb, client_hash text)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare inquiry_id uuid;
begin
  if char_length(client_hash) <> 64 then raise exception 'Invalid request'; end if;
  perform pg_advisory_xact_lock(hashtextextended(client_hash, 0));
  if (select count(*) from public.maquirent_inquiries where ip_hash = client_hash and created_at > now() - interval '15 minutes') >= 3
    then raise exception 'Too many requests' using errcode = 'P0001'; end if;
  insert into public.maquirent_inquiries(name, phone, email, service, location, message, ip_hash)
  values (inquiry->>'name', inquiry->>'phone', inquiry->>'email', inquiry->>'service', inquiry->>'location', inquiry->>'message', client_hash)
  returning id into inquiry_id;
  return inquiry_id;
end;
$$;
revoke all on function public.submit_maquirent_inquiry(jsonb, text) from public, anon, authenticated;
grant execute on function public.submit_maquirent_inquiry(jsonb, text) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('maquirent-media', 'maquirent-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

notify pgrst, 'reload schema';
commit;
