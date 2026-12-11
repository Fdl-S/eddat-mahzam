-- Stage 1 identity and marketplace reference data.
-- Auth identities live in auth.users; public profiles share the same UUID.

create type public.app_role as enum ('renter', 'owner', 'delivery_provider', 'admin');
create type public.role_status as enum ('active', 'onboarding', 'suspended');
create type public.onboarding_status as enum ('draft', 'submitted', 'active', 'suspended');

create table public.localities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar text not null check (length(trim(name_ar)) > 0),
  name_en text not null check (length(trim(name_en)) > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tool_categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.tool_categories(id) on delete restrict,
  slug text not null unique check (slug = lower(slug) and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ar text not null check (length(trim(name_ar)) > 0),
  name_en text not null check (length(trim(name_en)) > 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);

create index tool_categories_parent_idx on public.tool_categories(parent_id);
create index tool_categories_active_order_idx on public.tool_categories(is_active, sort_order);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or length(trim(display_name)) between 1 and 120),
  locality_id uuid references public.localities(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  status public.role_status not null default 'onboarding',
  activated_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (user_id, role),
  check ((role = 'renter' and status = 'active') or role <> 'renter'),
  check ((status = 'active') = (activated_at is not null))
);

create table public.owner_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status public.onboarding_status not null default 'draft',
  public_name text check (public_name is null or length(trim(public_name)) between 1 and 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.delivery_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  status public.onboarding_status not null default 'draft',
  service_locality_id uuid references public.localities(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_locality_idx on public.profiles(locality_id);
create index user_roles_role_status_idx on public.user_roles(role, status);
create index owner_profiles_status_idx on public.owner_profiles(status);
create index delivery_profiles_status_idx on public.delivery_profiles(status);

-- Supabase Auth resolves phone-change OTPs by the pending phone number. The Auth
-- table does not make phone_change unique, so serialize pending links per number.
-- This prevents two existing email accounts from racing to claim one phone OTP.



create function public.has_active_role(target_role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = target_role
      and ur.status = 'active'
  );
$$;

revoke all on function public.has_active_role(public.app_role) from public;
grant execute on function public.has_active_role(public.app_role) to anon, authenticated;

create function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_display_name text;
begin
  new_display_name := nullif(
    left(trim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120),
    ''
  );

  insert into public.profiles (id, display_name)
  values (new.id, new_display_name)
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role, status, activated_at)
  values (
    new.id,
    'renter',
    'active',
    coalesce(new.created_at, now())
  )
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_updated_at() from public, anon, authenticated;

create trigger localities_set_updated_at before update on public.localities
  for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.tool_categories
  for each row execute function public.set_updated_at();
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger owner_profiles_set_updated_at before update on public.owner_profiles
  for each row execute function public.set_updated_at();
create trigger delivery_profiles_set_updated_at before update on public.delivery_profiles
  for each row execute function public.set_updated_at();

alter table public.localities enable row level security;
alter table public.tool_categories enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.owner_profiles enable row level security;
alter table public.delivery_profiles enable row level security;

create policy "active localities are readable"
  on public.localities for select to anon, authenticated
  using (is_active or public.has_active_role('admin'));

create policy "admins manage localities"
  on public.localities for all to authenticated
  using (public.has_active_role('admin'))
  with check (public.has_active_role('admin'));

create policy "active categories are readable"
  on public.tool_categories for select to anon, authenticated
  using (is_active or public.has_active_role('admin'));

create policy "admins manage categories"
  on public.tool_categories for all to authenticated
  using (public.has_active_role('admin'))
  with check (public.has_active_role('admin'));

create policy "users read own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.has_active_role('admin'));

create policy "users update permitted profile fields"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.has_active_role('admin'))
  with check (id = (select auth.uid()) or public.has_active_role('admin'));

create policy "users read own roles"
  on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_active_role('admin'));

create policy "admins update role status"
  on public.user_roles for update to authenticated
  using (public.has_active_role('admin'))
  with check (public.has_active_role('admin'));

create policy "admins assign roles"
  on public.user_roles for insert to authenticated
  with check (public.has_active_role('admin'));

create policy "users read own owner onboarding"
  on public.owner_profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_active_role('admin'));

create policy "users start own owner onboarding"
  on public.owner_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'draft');

create policy "admins manage owner onboarding"
  on public.owner_profiles for all to authenticated
  using (public.has_active_role('admin'))
  with check (public.has_active_role('admin'));

create policy "users read own delivery onboarding"
  on public.delivery_profiles for select to authenticated
  using (user_id = (select auth.uid()) or public.has_active_role('admin'));

create policy "users start own delivery onboarding"
  on public.delivery_profiles for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'draft');

create policy "admins manage delivery onboarding"
  on public.delivery_profiles for all to authenticated
  using (public.has_active_role('admin'))
  with check (public.has_active_role('admin'));

revoke all on public.localities, public.tool_categories, public.profiles,
  public.user_roles, public.owner_profiles, public.delivery_profiles from anon, authenticated;

grant select on public.localities, public.tool_categories to anon, authenticated;
grant select, update (display_name, locality_id) on public.profiles to authenticated;
grant select on public.user_roles to authenticated;
grant insert, update (status, activated_at) on public.user_roles to authenticated;
grant select, insert, update, delete on public.owner_profiles, public.delivery_profiles to authenticated;
grant update on public.localities, public.tool_categories to authenticated;
grant insert, delete on public.localities, public.tool_categories to authenticated;

grant all on public.localities, public.tool_categories, public.profiles,
  public.user_roles, public.owner_profiles, public.delivery_profiles to service_role;

comment on table public.profiles is 'One public profile per auth.users identity; created by an Auth trigger.';
comment on table public.user_roles is 'Renter is assigned on account creation. Role writes are restricted to trusted admin/service operations.';
comment on table public.owner_profiles is 'Owner onboarding foundation; users may create their own draft only.';
comment on table public.delivery_profiles is 'Delivery onboarding foundation; vehicle registration is a later stage and does not require admin approval by default.';
