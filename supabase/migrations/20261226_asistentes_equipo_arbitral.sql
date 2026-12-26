-- Ejecutar UNA VEZ en Supabase SQL Editor del proyecto de Árbitros LaLiga.
-- Conserva las designaciones actuales y los datos del Kit Selector.

create table if not exists public.arbitros_asistentes (
  id text primary key,
  nombre text not null,
  categoria text not null default 'Primera División',
  foto_url text,
  created_at timestamptz not null default now()
);

alter table public.arbitros_asistentes enable row level security;
grant select on public.arbitros_asistentes to anon, authenticated;
grant insert, update on public.arbitros_asistentes to authenticated;

drop policy if exists "asistentes_lectura_publica" on public.arbitros_asistentes;
create policy "asistentes_lectura_publica" on public.arbitros_asistentes
for select to anon, authenticated using (true);

drop policy if exists "asistentes_edicion_admin" on public.arbitros_asistentes;
create policy "asistentes_edicion_admin" on public.arbitros_asistentes
for all to authenticated
using (exists (
  select 1 from public.usuarios u
  where u.id = (select auth.uid()) and u.rol = 'admin'
))
with check (exists (
  select 1 from public.usuarios u
  where u.id = (select auth.uid()) and u.rol = 'admin'
));

alter table public.designaciones_arbitrales
  add column if not exists equipo_ampliado jsonb not null
  default '{"asistente1":null,"asistente2":null,"cuarto":null,"avar":null}'::jsonb;

-- Las designaciones existentes no se borran ni se modifican.
-- Si existen políticas de UPDATE para designaciones_arbitrales,
-- conservan su funcionamiento. La nueva columna se actualiza con
-- el mismo permiso que las designaciones del administrador.
