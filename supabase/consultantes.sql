-- Perfiles de cada consultante y relación por lectura. Repetible.

create table if not exists public.consultantes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9-]{1,64}$'),
  updated bigint not null check (updated > 0),
  name text not null check (length(name) between 1 and 80),
  profile jsonb not null default '{}'::jsonb check (octet_length(profile::text) <= 20000),
  primary key (user_id, id)
);

alter table public.consultantes enable row level security;
revoke all on public.consultantes from anon, authenticated;
grant select, insert, update, delete on public.consultantes to authenticated;

drop policy if exists "ver consultantes propios" on public.consultantes;
drop policy if exists "guardar consultantes propios" on public.consultantes;
drop policy if exists "cambiar consultantes propios" on public.consultantes;
drop policy if exists "borrar consultantes propios" on public.consultantes;
create policy "ver consultantes propios" on public.consultantes for select to authenticated using ((select auth.uid()) = user_id);
create policy "guardar consultantes propios" on public.consultantes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar consultantes propios" on public.consultantes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar consultantes propios" on public.consultantes for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.consultantes_mas_reciente() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.updated < old.updated then return old; end if;
  return new;
end $$;
drop trigger if exists mas_reciente on public.consultantes;
create trigger mas_reciente before update on public.consultantes
  for each row execute function public.consultantes_mas_reciente();

alter table public.lecturas add column if not exists consultante_id text;
do $$ begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'lecturas_consultante_fk' and conrelid = 'public.lecturas'::regclass
  ) then
    alter table public.lecturas add constraint lecturas_consultante_fk
      foreign key (user_id, consultante_id) references public.consultantes (user_id, id);
  end if;
end $$;
