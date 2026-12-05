-- Esquema de Rescate del Abasto (antes Remate del Abasto) en Supabase.
-- Ejecutar una vez en el editor SQL del proyecto. Después poner VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.local.

create table if not exists public.lotes (
  id          text primary key,
  datos       jsonb not null,
  actualizado timestamptz not null default now()
);

create index if not exists lotes_actualizado on public.lotes (actualizado desc);

-- Para la demo no hay cuentas: cualquiera con la clave anónima lee, publica y reserva.
-- Antes de usarlo en el mercado hace falta identificar a la casera y al comprador, y limitar quién cambia qué.
alter table public.lotes enable row level security;

drop policy if exists "leer lotes" on public.lotes;
create policy "leer lotes" on public.lotes for select to anon using (true);

drop policy if exists "publicar lotes" on public.lotes;
create policy "publicar lotes" on public.lotes for insert to anon with check (true);

drop policy if exists "actualizar lotes" on public.lotes;
create policy "actualizar lotes" on public.lotes for update to anon using (true) with check (true);

-- Avisos en vivo a la pizarra y al escenario.
do $$
begin
  alter publication supabase_realtime add table public.lotes;
exception when duplicate_object then null;
end $$;
