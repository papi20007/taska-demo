-- =====================================================================
--  taska: base de datos en Supabase
--  ---------------------------------------------------------------------
--  Cómo usarlo: en Supabase, abre "SQL Editor", pega TODO este archivo y
--  dale a "Run". Se puede volver a correr sin problema (no borra datos).
--
--  Quién puede hacer qué:
--  - Cualquier visitante (rol "anon"):
--      * registrarse como trabajador y enviar solicitudes de contacto;
--      * ver los perfiles públicos, SIN teléfonos, documentos ni datos de la referencia.
--  - Personas del equipo (cuentas de la tabla "equipo"):
--      * ver todo, confirmar referencias, editar o eliminar perfiles y
--        cambiar el estado de las solicitudes.
--  - Cualquier otra cuenta que inicie sesión: lo mismo que un visitante.
-- =====================================================================


-- ---------- Tablas ----------

create table if not exists public.trabajadores (
  id                    bigint generated always as identity primary key,
  creado                timestamptz not null default now(),
  nombre                text not null check (char_length(nombre) between 3 and 60),
  foto                  text check (foto is null or (foto like 'data:image/jpeg;base64,%' and char_length(foto) <= 150000)),
  departamento          text not null check (char_length(departamento) between 1 and 40),
  municipio             text not null check (char_length(municipio) between 1 and 40),
  distrito              text not null check (char_length(distrito) between 1 and 40),
  edad                  text not null check (edad in ('18a24', '25a34', '35a44', '45a54', '55mas')),
  habilidades           text[] not null check (cardinality(habilidades) between 1 and 30 and char_length(array_to_string(habilidades, ',')) <= 600),
  otra_habilidad        text check (char_length(otra_habilidad) <= 40),
  experiencia           text not null check (experiencia in ('nueva', 'menos1', '1a3', 'mas3')),
  disponibilidad        text[] not null check (cardinality(disponibilidad) between 1 and 10 and char_length(array_to_string(disponibilidad, ',')) <= 100),
  transporte            text[] not null check (cardinality(transporte) between 1 and 10 and char_length(array_to_string(transporte, ',')) <= 100),
  telefono              text not null check (telefono ~ '^[267][0-9]{7}$'),
  ref_nombre            text check (char_length(ref_nombre) between 1 and 60),
  ref_telefono          text check (ref_telefono ~ '^[267][0-9]{7}$'),
  ref_relacion          text check (char_length(ref_relacion) between 1 and 40),
  referencia_confirmada boolean not null default false,
  autoriza              boolean not null check (autoriza),
  ejemplo               boolean not null default false
);

create table if not exists public.solicitudes (
  id               bigint generated always as identity primary key,
  creado           timestamptz not null default now(),
  trabajador_id    bigint not null references public.trabajadores (id) on delete cascade,
  empresa          text not null check (char_length(empresa) between 1 and 60),
  telefono_empresa text not null check (telefono_empresa ~ '^[267][0-9]{7}$'),
  puesto           text not null check (char_length(puesto) between 1 and 60),
  salario          numeric(10, 2) not null check (salario > 0 and salario < 100000),
  periodo          text not null check (periodo in ('al mes', 'a la quincena', 'por día')),
  fecha            date not null,
  estado           text not null default 'nueva' check (estado in ('nueva', 'contactado', 'contratado'))
);

create index if not exists solicitudes_trabajador_idx on public.solicitudes (trabajador_id);

-- Lo que se agregó después de la primera versión. Va aparte para que este
-- archivo también ponga al día una base que ya tiene datos.

-- DUI (9 dígitos, sin guion) o pasaporte. Solo lo ve el equipo. Puede quedar
-- vacío porque hay personas que se registraron antes de que se pidiera.
alter table public.trabajadores add column if not exists documento_tipo text;
alter table public.trabajadores add column if not exists documento_numero text;
alter table public.trabajadores drop constraint if exists trabajadores_documento_check;
alter table public.trabajadores add constraint trabajadores_documento_check check (
  (documento_tipo is null and documento_numero is null)
  or (documento_tipo is not null and documento_numero is not null and (
    (documento_tipo = 'dui' and documento_numero ~ '^[0-9]{9}$')
    or (documento_tipo = 'pasaporte' and documento_numero ~ '^[A-Z0-9]{6,12}$')
  ))
);

-- Fecha de la versión de las condiciones que aceptó cada persona.
alter table public.trabajadores add column if not exists condiciones date;
alter table public.solicitudes  add column if not exists condiciones date;

-- Pago por todo el trabajo, para trabajos específicos.
alter table public.solicitudes drop constraint if exists solicitudes_periodo_check;
alter table public.solicitudes add constraint solicitudes_periodo_check
  check (periodo in ('al mes', 'a la quincena', 'por día', 'por todo el trabajo'));

-- Cuentas del equipo. Para agregar a alguien, ver el final de este archivo.
create table if not exists public.equipo (
  user_id uuid primary key references auth.users (id) on delete cascade,
  creado  timestamptz not null default now()
);


-- ---------- ¿Esta cuenta es del equipo? ----------

create or replace function public.es_equipo()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.equipo where user_id = (select auth.uid()));
$$;


-- ---------- Perfiles públicos (sin teléfonos, documentos ni datos de la referencia) ----------

create or replace function public.perfiles_publicos()
returns table (
  id bigint,
  creado timestamptz,
  nombre text,
  foto text,
  departamento text,
  municipio text,
  distrito text,
  edad text,
  habilidades text[],
  otra_habilidad text,
  experiencia text,
  disponibilidad text[],
  transporte text[],
  tiene_referencia boolean,
  ref_relacion text,
  referencia_confirmada boolean,
  ejemplo boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.id, t.creado, t.nombre, t.foto, t.departamento, t.municipio, t.distrito,
         t.edad, t.habilidades, t.otra_habilidad, t.experiencia, t.disponibilidad,
         t.transporte, t.ref_nombre is not null, t.ref_relacion,
         t.referencia_confirmada, t.ejemplo
  from public.trabajadores t
  order by t.referencia_confirmada desc, t.creado desc;
$$;


-- ---------- Permisos ----------
-- Primero se quita todo lo que Supabase da por defecto y luego se da solo lo necesario.

revoke all on public.trabajadores, public.solicitudes, public.equipo from public, anon, authenticated;
revoke all on function public.es_equipo(), public.perfiles_publicos() from public, anon, authenticated;

grant execute on function public.es_equipo(), public.perfiles_publicos() to anon, authenticated;

-- Registrarse: solo estas columnas. Nadie de afuera puede marcar su propia
-- referencia como confirmada ni hacerse pasar por un perfil de ejemplo.
grant insert (nombre, foto, departamento, municipio, distrito, edad, habilidades, otra_habilidad,
              experiencia, disponibilidad, transporte, telefono, ref_nombre, ref_telefono,
              ref_relacion, documento_tipo, documento_numero, autoriza, condiciones)
  on public.trabajadores to anon, authenticated;

-- Pedir contacto: solo estas columnas (el estado empieza siempre en "nueva").
grant insert (trabajador_id, empresa, telefono_empresa, puesto, salario, periodo, fecha, condiciones)
  on public.solicitudes to anon, authenticated;

-- El equipo (además, cada fila pasa por las reglas de abajo).
grant select, delete on public.trabajadores, public.solicitudes to authenticated;
grant update (nombre, foto, departamento, municipio, distrito, edad, habilidades, otra_habilidad,
              experiencia, disponibilidad, transporte, telefono, ref_nombre, ref_telefono,
              ref_relacion, documento_tipo, documento_numero, referencia_confirmada)
  on public.trabajadores to authenticated;
grant update (estado) on public.solicitudes to authenticated;


-- ---------- Reglas por fila (Row Level Security) ----------

alter table public.trabajadores enable row level security;
alter table public.solicitudes  enable row level security;
alter table public.equipo       enable row level security;  -- sin reglas: nadie la lee desde la página

drop policy if exists "cualquiera se registra" on public.trabajadores;
create policy "cualquiera se registra" on public.trabajadores
  for insert to anon, authenticated
  with check (referencia_confirmada = false and ejemplo = false);

drop policy if exists "el equipo ve los registros" on public.trabajadores;
create policy "el equipo ve los registros" on public.trabajadores
  for select to authenticated
  using ((select public.es_equipo()));

drop policy if exists "el equipo confirma referencias" on public.trabajadores;  -- nombre anterior
drop policy if exists "el equipo edita los registros" on public.trabajadores;
create policy "el equipo edita los registros" on public.trabajadores
  for update to authenticated
  using ((select public.es_equipo()))
  with check ((select public.es_equipo()));

drop policy if exists "el equipo borra registros" on public.trabajadores;
create policy "el equipo borra registros" on public.trabajadores
  for delete to authenticated
  using ((select public.es_equipo()));

drop policy if exists "cualquiera pide contacto" on public.solicitudes;
create policy "cualquiera pide contacto" on public.solicitudes
  for insert to anon, authenticated
  with check (estado = 'nueva');

drop policy if exists "el equipo ve las solicitudes" on public.solicitudes;
create policy "el equipo ve las solicitudes" on public.solicitudes
  for select to authenticated
  using ((select public.es_equipo()));

drop policy if exists "el equipo cambia el estado" on public.solicitudes;
create policy "el equipo cambia el estado" on public.solicitudes
  for update to authenticated
  using ((select public.es_equipo()))
  with check ((select public.es_equipo()));

drop policy if exists "el equipo borra solicitudes" on public.solicitudes;
create policy "el equipo borra solicitudes" on public.solicitudes
  for delete to authenticated
  using ((select public.es_equipo()));


-- =====================================================================
--  AGREGAR A ALGUIEN AL EQUIPO
--  1. En Supabase: Authentication > Users > "Add user" > "Create new user".
--     Escribe su correo y una contraseña, y marca "Auto Confirm User".
--  2. Aquí en el SQL Editor, corre esto cambiando el correo:
--
--     insert into public.equipo (user_id)
--     select id from auth.users where email = 'correo@ejemplo.com';
-- =====================================================================


-- Avisa a la página que hay columnas nuevas, para que las use enseguida.
notify pgrst, 'reload schema';
