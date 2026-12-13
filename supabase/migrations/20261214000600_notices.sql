-- Notices and blog posts. Admins write; signed-in users read published rows.
-- Public (logged-out) pages read published rows on the server with the service role.
create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 100),
  body text not null check (char_length(body) between 1 and 20000),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create index notices_published_created_idx on public.notices (is_published, created_at desc);

alter table public.notices enable row level security;

create policy notices_select_published on public.notices
  for select to authenticated using (is_published);
create policy notices_admin_all on public.notices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select, insert, update, delete on public.notices to authenticated;
grant all on public.notices to service_role;
