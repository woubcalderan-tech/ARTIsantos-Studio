begin;

create schema studio_private;
revoke all on schema studio_private from public, anon, authenticated, service_role;

create table studio_private.staff_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('owner', 'developer_admin')),
  active boolean not null default false
);

create table studio_private.role_permissions (
  role text not null check (role in ('owner', 'developer_admin')),
  permission text not null check (permission in (
    'admin.access', 'website.manage', 'media.manage', 'content.publish',
    'catalog.manage', 'orders.manage', 'finance.read', 'tax.read', 'staff.manage'
  )),
  primary key (role, permission)
);

-- No client policies. Membership and permission changes require a trusted database administrator.
alter table studio_private.staff_members enable row level security;
alter table studio_private.role_permissions enable row level security;
revoke all on table studio_private.staff_members, studio_private.role_permissions
  from public, anon, authenticated, service_role;

insert into studio_private.role_permissions (role, permission) values
  ('owner', 'admin.access'),
  ('owner', 'website.manage'),
  ('owner', 'media.manage'),
  ('owner', 'content.publish'),
  ('owner', 'catalog.manage'),
  ('owner', 'orders.manage'),
  ('owner', 'finance.read'),
  ('owner', 'tax.read'),
  ('owner', 'staff.manage'),
  ('developer_admin', 'admin.access'),
  ('developer_admin', 'website.manage'),
  ('developer_admin', 'media.manage');

-- Resolve only the verified caller. Checking auth.sessions also denies a still-valid
-- JWT once Supabase Auth has removed its session row.
create function public.current_studio_staff_access()
returns table (staff_role text, permissions text[])
language sql
stable
security definer
set search_path = ''
as $$
  select staff.role, pg_catalog.array_agg(mapping.permission order by mapping.permission)
  from studio_private.staff_members as staff
  join studio_private.role_permissions as mapping on mapping.role = staff.role
  where staff.user_id = (select auth.uid())
    and staff.active
    and exists (
      select 1
      from auth.sessions as session
      where session.user_id = staff.user_id
        and session.id::text = (select auth.jwt() ->> 'session_id')
        and (session.not_after is null or session.not_after > pg_catalog.now())
    )
  group by staff.role;
$$;

revoke all on function public.current_studio_staff_access()
  from public, anon, authenticated, service_role;
grant execute on function public.current_studio_staff_access() to authenticated;

commit;
