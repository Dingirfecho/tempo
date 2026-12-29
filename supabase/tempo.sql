-- Tempo: cuentas, equipos y tableros compartidos. Hoy vive en el proyecto "Ventas" de AI-Q con prefijo tempo_.
-- Nadie toca las tablas directo: RLS sin políticas y sin permisos. Todo pasa por las funciones de abajo, que miran auth.uid() y el rol.
create table public.tempo_perfiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null check (char_length(btrim(nombre)) between 1 and 60),
  color text not null default '#8DA2FF' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  creado_en timestamptz not null default now()
);
create table public.tempo_equipos (
  id text primary key check (id ~ '^[a-z0-9]{6,24}$'),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 80),
  rev bigint not null default 1,          -- sube con cada cambio del equipo; la app pregunta sólo por esto
  creado_en timestamptz not null default now()
);
create table public.tempo_miembros (
  equipo text not null references public.tempo_equipos(id) on delete cascade,
  persona uuid not null references public.tempo_perfiles(id) on delete cascade,
  rol text not null default 'miembro' check (rol in ('admin','miembro','ver')),
  desde timestamptz not null default now(),
  primary key (equipo, persona)
);
create index tempo_miembros_persona on public.tempo_miembros(persona);
create table public.tempo_invitaciones (
  codigo text primary key,
  equipo text not null references public.tempo_equipos(id) on delete cascade,
  rol text not null check (rol in ('miembro','ver')),
  vence timestamptz not null default now() + interval '14 days'
);
create index tempo_invitaciones_equipo on public.tempo_invitaciones(equipo);
create table public.tempo_filas (         -- tableros, columnas, carriles, etiquetas, sprints, tarjetas y personas sin cuenta
  id text primary key check (id ~ '^[a-z0-9]{6,24}$'),
  equipo text not null references public.tempo_equipos(id) on delete cascade,
  tipo text not null check (tipo in ('tableros','columnas','carriles','etiquetas','sprints','tarjetas','personas')),
  datos jsonb not null check (jsonb_typeof(datos) = 'object' and pg_column_size(datos) < 200000),
  borrado boolean not null default false,
  por uuid references public.tempo_perfiles(id) on delete set null,
  rev bigint not null,
  cambiado_en timestamptz not null default now()
);
create index tempo_filas_rev on public.tempo_filas(equipo, rev);
create index tempo_filas_por on public.tempo_filas(por);
create table public.tempo_eventos (       -- quién hizo qué: sólo se agrega, y la persona y la hora las pone la base
  id text primary key check (id ~ '^[a-z0-9]{6,24}$'),
  equipo text not null references public.tempo_equipos(id) on delete cascade,
  persona uuid references public.tempo_perfiles(id) on delete set null,
  tab text, tar text,
  txt text not null check (char_length(txt) <= 600),
  rev bigint not null,
  f timestamptz not null default now()
);
create index tempo_eventos_rev on public.tempo_eventos(equipo, rev);
create index tempo_eventos_persona on public.tempo_eventos(persona);

alter table public.tempo_perfiles enable row level security;
alter table public.tempo_equipos enable row level security;
alter table public.tempo_miembros enable row level security;
alter table public.tempo_invitaciones enable row level security;
alter table public.tempo_filas enable row level security;
alter table public.tempo_eventos enable row level security;
revoke all on public.tempo_perfiles, public.tempo_equipos, public.tempo_miembros, public.tempo_invitaciones, public.tempo_filas, public.tempo_eventos from anon, authenticated;

create function public.tempo_rol(p_equipo text) returns text language sql stable security definer set search_path = '' as
$$ select rol from public.tempo_miembros where equipo = p_equipo and persona = (select auth.uid()) $$;

create function public.tempo_perfil(p_nombre text, p_color text default null) returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'sin_sesion' using errcode = '42501'; end if;
  insert into public.tempo_perfiles(id, nombre, color) values (auth.uid(), btrim(p_nombre), coalesce(p_color, '#8DA2FF'))
  on conflict (id) do update set nombre = excluded.nombre, color = coalesce(p_color, tempo_perfiles.color);
  update public.tempo_equipos e set rev = rev + 1 from public.tempo_miembros m where m.equipo = e.id and m.persona = auth.uid();
end $$;

create function public.tempo_equipo_crear(p_id text, p_nombre text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.tempo_perfiles where id = auth.uid()) then raise exception 'sin_perfil' using errcode = '42501'; end if;
  if (select count(*) from public.tempo_miembros where persona = auth.uid()) >= 40 then raise exception 'demasiados_equipos'; end if;
  insert into public.tempo_equipos(id, nombre) values (p_id, btrim(p_nombre));
  insert into public.tempo_miembros(equipo, persona, rol) values (p_id, auth.uid(), 'admin');
end $$;

create function public.tempo_equipo_nombre(p_equipo text, p_nombre text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if public.tempo_rol(p_equipo) is distinct from 'admin' then raise exception 'sin_permiso' using errcode = '42501'; end if;
  update public.tempo_equipos set nombre = btrim(p_nombre), rev = rev + 1 where id = p_equipo;
end $$;

-- p_rol null saca a la persona. Cada uno puede irse solo; lo demás es de quien administra.
create function public.tempo_miembro(p_equipo text, p_persona uuid, p_rol text) returns void language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.tempo_equipos where id = p_equipo for update;
  if public.tempo_rol(p_equipo) is distinct from 'admin' and not (p_persona = auth.uid() and p_rol is null and public.tempo_rol(p_equipo) is not null)
    then raise exception 'sin_permiso' using errcode = '42501'; end if;
  if p_rol is null then delete from public.tempo_miembros where equipo = p_equipo and persona = p_persona;
  else update public.tempo_miembros set rol = p_rol where equipo = p_equipo and persona = p_persona; end if;
  if not exists (select 1 from public.tempo_miembros where equipo = p_equipo and rol = 'admin') then raise exception 'falta_admin'; end if;
  update public.tempo_equipos set rev = rev + 1 where id = p_equipo;
end $$;

create function public.tempo_invitar(p_equipo text, p_rol text) returns text language plpgsql security definer set search_path = '' as $$
declare c text := replace(gen_random_uuid()::text, '-', '');
begin
  if public.tempo_rol(p_equipo) is distinct from 'admin' then raise exception 'sin_permiso' using errcode = '42501'; end if;
  delete from public.tempo_invitaciones where equipo = p_equipo and (vence < now() or rol = p_rol);   -- un enlace nuevo anula el anterior
  insert into public.tempo_invitaciones(codigo, equipo, rol) values (c, p_equipo, p_rol);
  return c;
end $$;

create function public.tempo_unirse(p_codigo text) returns text language plpgsql security definer set search_path = '' as $$
declare i public.tempo_invitaciones;
begin
  if not exists (select 1 from public.tempo_perfiles where id = auth.uid()) then raise exception 'sin_perfil' using errcode = '42501'; end if;
  select * into i from public.tempo_invitaciones where codigo = p_codigo and vence > now();
  if not found then raise exception 'invitacion_vencida'; end if;
  insert into public.tempo_miembros(equipo, persona, rol) values (i.equipo, auth.uid(), i.rol) on conflict do nothing;
  update public.tempo_equipos set rev = rev + 1 where id = i.equipo;
  return i.equipo;
end $$;

-- Todo lo nuevo desde la última vez. p_desde = {"equipo": rev}. Un equipo que no vino antes llega entero.
create function public.tempo_traer(p_desde jsonb default '{}') returns jsonb language sql stable security definer set search_path = '' as $$
  with mios as (
    select e.id, e.nombre, e.rev, m.rol, coalesce((p_desde ->> e.id)::bigint, 0) as desde
    from public.tempo_miembros m join public.tempo_equipos e on e.id = m.equipo where m.persona = (select auth.uid()))
  select jsonb_build_object(
    'perfil', (select jsonb_build_object('id', id, 'nombre', nombre, 'color', color) from public.tempo_perfiles where id = (select auth.uid())),
    'equipos', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'nombre', x.nombre, 'rev', x.rev, 'miembros', case when x.rev > x.desde then
        (select jsonb_agg(jsonb_build_object('p', p.id, 'nombre', p.nombre, 'color', p.color, 'rol', m.rol) order by m.desde, p.id) from public.tempo_miembros m join public.tempo_perfiles p on p.id = m.persona where m.equipo = x.id) end) order by x.nombre, x.id) from mios x), '[]'),
    'filas', coalesce((select jsonb_agg(jsonb_build_object('id', f.id, 'equipo', f.equipo, 'tipo', f.tipo, 'datos', f.datos, 'borrado', f.borrado)) from mios x join public.tempo_filas f on f.equipo = x.id and f.rev > x.desde and (x.desde > 0 or not f.borrado)), '[]'),
    'eventos', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'f', floor(extract(epoch from v.f) * 1000), 'p', v.persona, 'tab', v.tab, 'tar', v.tar, 'txt', v.txt, 'equipo', v.equipo))
      from mios x cross join lateral (select * from public.tempo_eventos q where q.equipo = x.id and q.rev > x.desde order by q.rev desc, q.f desc limit 1000) v), '[]')) $$;

-- Guarda un lote. Cada fila trae sólo los campos que cambiaron, así dos personas pueden tocar la misma tarjeta.
create function public.tempo_guardar(p_equipo text, p_filas jsonb, p_eventos jsonb default '[]') returns bigint language plpgsql security definer set search_path = '' as $$
declare r bigint; x jsonb; v public.tempo_filas; d jsonb; yo uuid := auth.uid(); com jsonb;
begin
  if coalesce(public.tempo_rol(p_equipo), 'ver') not in ('admin','miembro') then raise exception 'sin_permiso' using errcode = '42501'; end if;
  if jsonb_array_length(p_filas) > 1000 or jsonb_array_length(p_eventos) > 1000 then raise exception 'lote_grande'; end if;
  update public.tempo_equipos set rev = rev + 1 where id = p_equipo returning rev into r;   -- de paso, ordena los guardados del equipo
  for x in select * from jsonb_array_elements(p_filas) loop
    d := coalesce(x -> 'datos', '{}');
    select * into v from public.tempo_filas where id = x ->> 'id';
    if found and v.equipo <> p_equipo then raise exception 'sin_permiso' using errcode = '42501'; end if;
    if d ? 'com' then   -- los comentarios sólo se agregan, y llevan la firma de quien los escribe
      select coalesce(jsonb_agg(c), '[]') into com from (
        select c from jsonb_array_elements(coalesce(v.datos -> 'com', '[]')) c
        union all
        select case when exists (select 1 from public.tempo_filas g where g.id = c ->> 'p' and g.tipo = 'personas' and g.equipo = p_equipo) then c
          else c || jsonb_build_object('p', yo, 'f', floor(extract(epoch from now()) * 1000)) end
        from jsonb_array_elements(d -> 'com') c
        where not exists (select 1 from jsonb_array_elements(coalesce(v.datos -> 'com', '[]')) o where o ->> 'id' = c ->> 'id')) q;
      d := d || jsonb_build_object('com', com);
    end if;
    if v.id is null then
      insert into public.tempo_filas(id, equipo, tipo, datos, borrado, por, rev) values (x ->> 'id', p_equipo, x ->> 'tipo', d, coalesce((x ->> 'borrado')::boolean, false), yo, r);
    else
      update public.tempo_filas set datos = datos || d, borrado = coalesce((x ->> 'borrado')::boolean, borrado), por = yo, rev = r, cambiado_en = now() where id = v.id;
    end if;
  end loop;
  insert into public.tempo_eventos(id, equipo, persona, tab, tar, txt, rev)
    select e ->> 'id', p_equipo, yo, e ->> 'tab', e ->> 'tar', left(e ->> 'txt', 600), r from jsonb_array_elements(p_eventos) e on conflict (id) do nothing;
  return r;
end $$;

-- Borra la cuenta. Si administraba solo, pasa a administrar quien siga; un equipo sin nadie se borra.
-- El usuario es compartido con otras apps de AI-Q: sólo se borra del todo si no usa Uke Path.
create function public.tempo_borrar_cuenta() returns void language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); q text;
begin
  for q in select equipo from public.tempo_miembros where persona = yo order by equipo loop
    perform 1 from public.tempo_equipos where id = q for update;
    delete from public.tempo_miembros where equipo = q and persona = yo;
    if not exists (select 1 from public.tempo_miembros where equipo = q) then delete from public.tempo_equipos where id = q;
    elsif not exists (select 1 from public.tempo_miembros where equipo = q and rol = 'admin') then
      update public.tempo_miembros set rol = 'admin' where equipo = q and persona = (select persona from public.tempo_miembros where equipo = q order by (rol = 'ver'), desde, persona limit 1);
    end if;
    update public.tempo_equipos set rev = rev + 1 where id = q;
  end loop;
  delete from public.tempo_perfiles where id = yo;
  if not exists (select 1 from public.uku_perfiles where user_id = yo) and not exists (select 1 from public.uku_progreso where user_id = yo) then delete from auth.users where id = yo; end if;
end $$;

revoke all on function public.tempo_rol(text), public.tempo_perfil(text,text), public.tempo_equipo_crear(text,text), public.tempo_equipo_nombre(text,text), public.tempo_miembro(text,uuid,text), public.tempo_invitar(text,text), public.tempo_unirse(text), public.tempo_traer(jsonb), public.tempo_guardar(text,jsonb,jsonb), public.tempo_borrar_cuenta() from public, anon, authenticated;
grant execute on function public.tempo_perfil(text,text), public.tempo_equipo_crear(text,text), public.tempo_equipo_nombre(text,text), public.tempo_miembro(text,uuid,text), public.tempo_invitar(text,text), public.tempo_unirse(text), public.tempo_traer(jsonb), public.tempo_guardar(text,jsonb,jsonb), public.tempo_borrar_cuenta() to authenticated;
