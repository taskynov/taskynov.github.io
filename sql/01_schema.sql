-- TASKYNOV Сабақ — схема базы (Supabase / Postgres)
-- Запускать один раз: Supabase → SQL Editor → вставить весь файл → Run.

-- 1. Профили учителей
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text unique not null,
  name text not null default '',
  school text not null default '',
  trial_until timestamptz not null default (now() + interval '3 days'),
  pro_until timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Оплаты (вносит только админ)
create table if not exists public.payments (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  months int not null check (months > 0),
  amount int not null default 0,
  method text not null default 'kaspi',
  note text not null default '',
  pro_until_after timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 3. Каталог уроков (открыт всем) и содержимое (только с доступом)
create table if not exists public.lessons (
  id text primary key,
  subject text not null,
  grade int not null,
  quarter int not null check (quarter between 1 and 4),
  num int not null default 1,
  lang text not null default 'kk',
  title text not null,
  title_ru text not null default '',
  goal text not null default '',
  goals jsonb not null default '[]',
  minutes int not null default 45,
  free boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists lessons_sgq on public.lessons(subject, grade, quarter, num);

create table if not exists public.lesson_content (
  lesson_id text primary key references public.lessons(id) on delete cascade,
  content jsonb not null
);

-- 4. Вспомогательные функции
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.has_access() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and (p.trial_until > now() or coalesce(p.pro_until, '-infinity') > now() or p.is_admin)
  )
$$;

-- 5. Профиль создаётся сам при регистрации
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone, name, school)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'phone', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'school', '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- 6. Включение тарифа (только админ): продлевает от текущей даты окончания
create or replace function public.activate_plan(p_phone text, p_months int, p_amount int, p_method text default 'kaspi', p_note text default '')
returns public.profiles
language plpgsql security definer set search_path = public as $$
declare prof public.profiles; new_until timestamptz;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  select * into prof from public.profiles where phone = regexp_replace(p_phone, '\D', '', 'g');
  if prof.id is null then raise exception 'teacher not found'; end if;
  new_until := greatest(now(), coalesce(prof.pro_until, now())) + make_interval(months => p_months);
  update public.profiles set pro_until = new_until where id = prof.id returning * into prof;
  insert into public.payments(user_id, months, amount, method, note, pro_until_after, created_by)
  values (prof.id, p_months, p_amount, p_method, p_note, new_until, auth.uid());
  return prof;
end $$;

-- Отключить доступ (ошибочная оплата, возврат)
create or replace function public.revoke_plan(p_phone text)
returns public.profiles
language plpgsql security definer set search_path = public as $$
declare prof public.profiles;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.profiles set pro_until = now() where phone = regexp_replace(p_phone, '\D', '', 'g') returning * into prof;
  return prof;
end $$;

-- 7. Права (RLS)
alter table public.profiles enable row level security;
alter table public.payments enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_content enable row level security;

drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists "own profile edit" on public.profiles;
create policy "own profile edit" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
-- учитель может менять только имя и школу
revoke update on public.profiles from authenticated, anon;
grant update (name, school) on public.profiles to authenticated;

drop policy if exists "own payments read" on public.payments;
create policy "own payments read" on public.payments for select using (user_id = auth.uid() or public.is_admin());

drop policy if exists "catalog read" on public.lessons;
create policy "catalog read" on public.lessons for select using (published or public.is_admin());
drop policy if exists "catalog admin" on public.lessons;
create policy "catalog admin" on public.lessons for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "content read" on public.lesson_content;
create policy "content read" on public.lesson_content for select using (
  exists (select 1 from public.lessons l where l.id = lesson_id and l.published and l.free)
  or public.has_access()
);
drop policy if exists "content admin" on public.lesson_content;
create policy "content admin" on public.lesson_content for all using (public.is_admin()) with check (public.is_admin());

grant execute on function public.activate_plan(text,int,int,text,text) to authenticated;
grant execute on function public.revoke_plan(text) to authenticated;
grant execute on function public.has_access() to authenticated, anon;

-- 8. Доступ Data API (в новых проектах Supabase гранты не выдаются автоматически)
grant usage on schema public to anon, authenticated;
grant select on public.lessons, public.lesson_content to anon, authenticated;
grant select on public.profiles, public.payments to authenticated;
grant insert, update, delete on public.lessons, public.lesson_content to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 9. Сброс пароля учителю (только админ)
create extension if not exists pgcrypto with schema extensions;
create or replace function public.admin_set_password(p_phone text, p_password text)
returns void language plpgsql security definer set search_path = public, extensions, auth as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  if length(p_password) < 6 then raise exception 'password too short'; end if;
  select id into uid from public.profiles where phone = regexp_replace(p_phone, '\D', '', 'g');
  if uid is null then raise exception 'teacher not found'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
end $$;
revoke execute on function public.admin_set_password(text,text) from public, anon;
grant execute on function public.admin_set_password(text,text) to authenticated;
