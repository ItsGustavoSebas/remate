-- Esquema de Rescate del Abasto (antes Remate del Abasto) en Supabase.
-- Ejecutar en el editor SQL del proyecto (se puede repetir sin romper nada).
-- Después poner VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env.local.

-- ——— Lotes ———
create table if not exists public.lotes (
  id          text primary key,
  datos       jsonb not null,
  actualizado timestamptz not null default now()
);

create index if not exists lotes_actualizado on public.lotes (actualizado desc);

-- La casera no tiene cuenta: con la clave anónima publica sus lotes y marca la entrega.
-- Los convenios con sesión iniciada (rol authenticated) también tienen que poder leerlos.
-- En el mercado: la casera entra con su puesto y un PIN, y solo toca sus lotes.
alter table public.lotes enable row level security;

drop policy if exists "leer lotes" on public.lotes;
create policy "leer lotes" on public.lotes for select to anon, authenticated using (true);

drop policy if exists "publicar lotes" on public.lotes;
create policy "publicar lotes" on public.lotes for insert to anon, authenticated with check (true);

drop policy if exists "actualizar lotes" on public.lotes;
create policy "actualizar lotes" on public.lotes for update to anon, authenticated using (true) with check (true);

-- Los datos de demostración (id «demo-…», simulados) se pueden borrar desde el laboratorio. Los demás lotes, no.
drop policy if exists "quitar lotes de demo" on public.lotes;
create policy "quitar lotes de demo" on public.lotes for delete to anon, authenticated using (id like 'demo-%');

-- ——— Convenios con cuenta (correo o Google) ———
-- Quién representa a qué convenio. Para la demo, cada persona con cuenta elige su convenio;
-- en el mercado, lo aprueba quien administra (agregar un estado «pendiente»).
create table if not exists public.miembros (
  user_id  uuid not null references auth.users (id) on delete cascade,
  convenio text not null,
  creado   timestamptz not null default now(),
  primary key (user_id, convenio)
);

alter table public.miembros enable row level security;

drop policy if exists "ver mis convenios" on public.miembros;
create policy "ver mis convenios" on public.miembros for select to authenticated using (user_id = auth.uid());

drop policy if exists "unirme a un convenio" on public.miembros;
create policy "unirme a un convenio" on public.miembros for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "dejar un convenio" on public.miembros;
create policy "dejar un convenio" on public.miembros for delete to authenticated using (user_id = auth.uid());

-- Respuestas de los convenios: solo puede responder quien inició sesión y es miembro de ese convenio.
-- Todos las leen (la casera ve en qué quedó su lote). Una sola respuesta por convenio y lote.
create table if not exists public.respuestas (
  lote_id  text not null,
  convenio text not null,
  acepta   boolean not null,
  motivo   text check (motivo in ('poco', 'producto', 'estado', 'lleno', 'otro')),
  en       timestamptz not null default now(),
  user_id  uuid not null default auth.uid() references auth.users (id),
  primary key (lote_id, convenio)
);

create index if not exists respuestas_en on public.respuestas (en desc);

alter table public.respuestas enable row level security;

drop policy if exists "leer respuestas" on public.respuestas;
create policy "leer respuestas" on public.respuestas for select to anon, authenticated using (true);

drop policy if exists "responder por mi convenio" on public.respuestas;
create policy "responder por mi convenio" on public.respuestas for insert to authenticated with check (
  user_id = auth.uid()
  and exists (select 1 from public.miembros m where m.user_id = auth.uid() and m.convenio = respuestas.convenio)
);

-- ——— Avisos en vivo ———
do $$
begin
  alter publication supabase_realtime add table public.lotes;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.respuestas;
exception when duplicate_object then null;
end $$;
