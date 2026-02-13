create type public.org_role as enum (
  'owner',
  'admin',
  'member',
  'viewer',
  'system'
);

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_super_org boolean not null default false,
  created_by uuid not null references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists organizations_is_super_org_idx
  on public.organizations (is_super_org);

create table if not exists public.org_memberships (
  org_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.org_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create index if not exists org_memberships_user_id_idx
  on public.org_memberships (user_id);

create index if not exists org_memberships_org_id_idx
  on public.org_memberships (org_id);

create unique index if not exists org_memberships_system_unique_idx
  on public.org_memberships (org_id)
  where role = 'system';

create table if not exists public.org_invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations (id) on delete cascade,
  email text not null,
  role public.org_role not null default 'member',
  token text not null unique,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_by uuid references auth.users (id) on delete set null,
  accepted_at timestamptz
);

alter table public.org_invites
  add constraint org_invites_role_not_system
  check (role <> 'system');

create index if not exists org_invites_org_id_idx
  on public.org_invites (org_id);

create index if not exists org_invites_email_idx
  on public.org_invites (email);

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  address_line1 text,
  address_line2 text,
  city text,
  region text,
  postal_code text,
  country_code text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.organizations enable row level security;
alter table public.org_memberships enable row level security;
alter table public.org_invites enable row level security;
alter table public.users enable row level security;

create policy "Organizations are visible to members"
  on public.organizations
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.org_memberships m
      where m.user_id = auth.uid()
        and m.org_id = organizations.id
    )
    or organizations.created_by = auth.uid()
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Organizations are visible to invitees"
  on public.organizations
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.org_invites i
      where i.org_id = organizations.id
        and lower(i.email) = lower(auth.jwt()->>'email')
        and i.accepted_at is null
        and i.expires_at > now()
    )
  );

create policy "Organizations can be created by their creator"
  on public.organizations
  for insert
  to authenticated
  with check (created_by = auth.uid());

create policy "Organizations can be updated by org admins"
  on public.organizations
  for update
  to authenticated
  using (
    (
      auth.jwt()->>'org_id' = organizations.id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  )
  with check (
    (
      auth.jwt()->>'org_id' = organizations.id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Organizations can be deleted by org owners"
  on public.organizations
  for delete
  to authenticated
  using (
    (
      auth.jwt()->>'org_id' = organizations.id::text
      and auth.jwt()->>'org_role' = 'owner'
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Org memberships are visible to org members"
  on public.org_memberships
  for select
  to authenticated
  using (
    org_memberships.user_id = auth.uid()
    or (
      auth.jwt()->>'org_id' = org_memberships.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Org memberships can be created by org admins"
  on public.org_memberships
  for insert
  to authenticated
  with check (
    (
      org_memberships.user_id = auth.uid()
      and org_memberships.role = 'owner'
      and exists (
        select 1
        from public.organizations o
        where o.id = org_memberships.org_id
          and o.created_by = auth.uid()
      )
    )
    or (
      auth.jwt()->>'org_id' = org_memberships.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Org memberships can be created by invitees"
  on public.org_memberships
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.org_invites i
      where i.org_id = org_memberships.org_id
        and lower(i.email) = lower(auth.jwt()->>'email')
        and i.expires_at > now()
        and (
          i.accepted_at is null
          or i.accepted_by = (auth.jwt()->>'sub')::uuid
        )
    )
  );

create policy "Org memberships can be updated by org admins"
  on public.org_memberships
  for update
  to authenticated
  using (
    (
      auth.jwt()->>'org_id' = org_memberships.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  )
  with check (
    (
      auth.jwt()->>'org_id' = org_memberships.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Org memberships can be deleted by org owners"
  on public.org_memberships
  for delete
  to authenticated
  using (
    (
      auth.jwt()->>'org_id' = org_memberships.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Org invites are visible to org admins"
  on public.org_invites
for select
to authenticated
using (
  email = (auth.jwt() ->> 'email')
);

create policy "Invitees can read their invites"
  on public.org_invites
  for select
  to authenticated
  using (
    lower(org_invites.email) = lower(auth.jwt()->>'email')
    and org_invites.accepted_at is null
    and org_invites.expires_at > now()
  );

create policy "Org admins can create invites"
  on public.org_invites
  for insert
  to authenticated
  with check (
    (
      auth.jwt()->>'org_id' = org_invites.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Invitees can accept their invites"
on public.org_invites
for update
to authenticated
using (
  accepted_at is null
  and email = (auth.jwt() ->> 'email')
)
with check (
  true
);


create policy "Org admins can delete invites"
  on public.org_invites
  for delete
  to authenticated
  using (
    (
      auth.jwt()->>'org_id' = org_invites.org_id::text
      and auth.jwt()->>'org_role' in ('owner', 'admin')
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create policy "Users can view their profile"
  on public.users
  for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert their profile"
  on public.users
  for insert
  to authenticated
  with check (auth.uid() = id);

create policy "Users can update their profile"
  on public.users
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can delete their profile"
  on public.users
  for delete
  to authenticated
  using (auth.uid() = id);

create policy "Org admins can read team profiles"
  on public.users
  for select
  to authenticated
  using (
    id = auth.uid()
    or (
      auth.jwt()->>'org_role' in ('owner', 'admin')
      and exists (
        select 1
        from public.org_memberships m
        where m.user_id = users.id
          and m.org_id::text = (auth.jwt()->>'org_id')
      )
    )
    or coalesce((auth.jwt()->>'is_super_user')::boolean, false)
  );

create or replace function public.handle_auth_user_created()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

revoke execute on function public.handle_auth_user_created() from public, anon;
grant execute on function public.handle_auth_user_created() to supabase_auth_admin;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_auth_user_created();

create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  claims jsonb := coalesce(event->'claims', '{}'::jsonb);
  active_org_id uuid;
  resolved_org_id uuid;
  resolved_role public.org_role;
  super_user boolean := false;
begin
  select (raw_user_meta_data->>'active_org_id')::uuid
    into active_org_id
    from auth.users
   where id = (event->>'user_id')::uuid;

  if active_org_id is not null then
    select m.org_id, m.role
      into resolved_org_id, resolved_role
      from public.org_memberships m
     where m.user_id = (event->>'user_id')::uuid
       and m.org_id = active_org_id;
  end if;

  if resolved_org_id is null then
    select m.org_id, m.role
      into resolved_org_id, resolved_role
      from public.org_memberships m
     where m.user_id = (event->>'user_id')::uuid
     order by m.created_at asc
     limit 1;
  end if;

  select exists (
    select 1
      from public.org_memberships sm
      join public.organizations so on so.id = sm.org_id
     where sm.user_id = (event->>'user_id')::uuid
       and so.is_super_org
  ) into super_user;

  claims := jsonb_set(
    claims,
    '{org_id}',
    coalesce(to_jsonb(resolved_org_id), 'null'::jsonb),
    true
  );
  claims := jsonb_set(
    claims,
    '{org_role}',
    coalesce(to_jsonb(resolved_role), 'null'::jsonb),
    true
  );
  claims := jsonb_set(claims, '{is_super_user}', to_jsonb(super_user), true);

  event := jsonb_set(event, '{claims}', claims);
  return event;
end;
$$;

revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
grant usage on schema public to supabase_auth_admin;
grant select on public.org_memberships to supabase_auth_admin;
grant select on public.organizations to supabase_auth_admin;
grant select on auth.users to supabase_auth_admin;
