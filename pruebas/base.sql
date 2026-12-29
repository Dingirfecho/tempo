-- Imita lo mínimo de Supabase para probar en un Postgres propio.
create role anon; create role authenticated;
create schema auth; grant usage on schema auth to anon, authenticated;
create table auth.users(id uuid primary key default gen_random_uuid(), email text unique, clave text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
create table public.uku_perfiles(user_id uuid); create table public.uku_progreso(user_id uuid);
create schema storage; grant usage on schema storage to authenticated, anon;
create table storage.buckets(id text primary key, name text, public boolean, file_size_limit bigint);
create table storage.objects(bucket_id text, name text, primary key (bucket_id, name));
alter table storage.objects enable row level security; grant all on storage.objects to authenticated, anon;
