-- updated_at for imports (already has created_by) and profiles (self-registered, so no created_by).

alter table public.imports add column updated_at timestamptz not null default now();
alter table public.profiles add column updated_at timestamptz not null default now();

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

create trigger imports_updated_at before update on public.imports
  for each row execute function public.set_updated_at();
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
