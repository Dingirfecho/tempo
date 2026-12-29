-- Archivos y audios de las tarjetas. Bucket privado; la ruta es equipo/tarjeta/archivo y el permiso sale del equipo.
insert into storage.buckets (id, name, public, file_size_limit) values ('tempo', 'tempo', false, 26214400) on conflict (id) do nothing;
grant execute on function public.tempo_rol(text) to authenticated;   -- sólo dice el rol de quien pregunta
create policy tempo_adj_ver on storage.objects for select to authenticated
  using (bucket_id = 'tempo' and public.tempo_rol(split_part(name, '/', 1)) is not null);
create policy tempo_adj_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'tempo' and name ~ '^[a-z0-9]{6,24}/[a-z0-9]{6,24}/[a-z0-9]{6,24}$' and public.tempo_rol(split_part(name, '/', 1)) in ('admin', 'miembro'));
create policy tempo_adj_borrar on storage.objects for delete to authenticated
  using (bucket_id = 'tempo' and public.tempo_rol(split_part(name, '/', 1)) in ('admin', 'miembro'));
