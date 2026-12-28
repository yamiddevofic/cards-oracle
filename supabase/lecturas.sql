-- La Mesa Roja · copia del historial en la cuenta de cada persona.
-- Pegar en Supabase › SQL Editor › Run. Para perfiles de consultantes, ejecutar
-- después supabase/consultantes.sql. Ambos scripts se pueden repetir.

create table if not exists public.lecturas (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null check (id ~ '^[a-z0-9-]{1,64}$'),
  updated bigint not null check (updated > 0),
  deleted boolean not null default false,
  data jsonb check (data is null or octet_length(data::text) <= 1000000),
  primary key (user_id, id),
  check (deleted = (data is null))
);

-- Sin sesión no se ve ni se escribe nada. Con sesión, solo lo propio.
alter table public.lecturas enable row level security;
revoke all on public.lecturas from anon, authenticated;
grant select, insert, update, delete on public.lecturas to authenticated;

drop policy if exists "ver las propias" on public.lecturas;
drop policy if exists "guardar las propias" on public.lecturas;
drop policy if exists "cambiar las propias" on public.lecturas;
drop policy if exists "borrar las propias" on public.lecturas;
create policy "ver las propias" on public.lecturas for select to authenticated using ((select auth.uid()) = user_id);
create policy "guardar las propias" on public.lecturas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar las propias" on public.lecturas for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "borrar las propias" on public.lecturas for delete to authenticated using ((select auth.uid()) = user_id);

-- Un dispositivo atrasado no pisa una versión más nueva.
create or replace function public.lecturas_mas_reciente() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.updated < old.updated then return old; end if;
  return new;
end $$;
drop trigger if exists mas_reciente on public.lecturas;
create trigger mas_reciente before update on public.lecturas
  for each row execute function public.lecturas_mas_reciente();
