-- Pedidos por voz con Claude: quién puede usarlo y cuánto por día. Cada pedido cuesta plata, y el registro es abierto.
create table public.tempo_voz_dueno (persona uuid primary key references auth.users(id) on delete cascade); -- quien paga la llave: lo usan sus equipos
create table public.tempo_voz_uso (persona uuid not null references auth.users(id) on delete cascade, dia date not null default current_date, n int not null default 0, primary key (persona, dia));
alter table public.tempo_voz_dueno enable row level security;
alter table public.tempo_voz_uso enable row level security;
revoke all on public.tempo_voz_dueno, public.tempo_voz_uso from anon, authenticated;
create function public.tempo_voz_turno() returns void language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); mios int; todos int;
begin
  if yo is null then raise exception 'sin_sesion'; end if;
  if not exists (select 1 from public.tempo_miembros a join public.tempo_miembros b on b.equipo = a.equipo join public.tempo_voz_dueno d on d.persona = b.persona and b.rol = 'admin' where a.persona = yo and a.rol <> 'ver') then raise exception 'voz_sin_permiso'; end if;
  select coalesce(sum(n), 0) into todos from public.tempo_voz_uso where dia = current_date;
  insert into public.tempo_voz_uso as u (persona, n) values (yo, 1) on conflict (persona, dia) do update set n = u.n + 1 returning n into mios;
  if mios > 200 or todos >= 500 then raise exception 'voz_limite'; end if;
end $$;
revoke all on function public.tempo_voz_turno() from public, anon, authenticated;
grant execute on function public.tempo_voz_turno() to authenticated;
-- Después, una sola vez: insert into public.tempo_voz_dueno select id from auth.users where email = '...';
