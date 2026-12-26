-- =============================================================================
--  FLOOREKA HEALTH HUB – Skema pangkalan data & dasar keselamatan (Supabase)
--  Jalankan keseluruhan fail ini dalam Supabase > SQL Editor > New query > Run.
--  Fail ini selamat dijalankan semula (idempotent) bagi kebanyakan objek.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. PROFIL, PERANAN & JEMPUTAN KAKITANGAN
--    superadmin : semua kuasa + urus pengguna, peranan & jemputan
--    admin      : doktor penyemak – terbit kandungan kesihatan + urus maklumat klinik
--    pendaftar  : kaunter – promosi & pengumuman, waktu operasi, perkhidmatan,
--                 doktor, slaid ruang menunggu; boleh sedia DRAF kandungan kesihatan
--    klinikal   : anggota klinikal (doktor/MA/JM) – Dokumen Klinik sahaja
--    editor     : sedia draf kandungan kesihatan sahaja
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text,                                            -- NULL = tiada akses
  created_at timestamptz not null default now()
);
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('superadmin', 'admin', 'pendaftar', 'klinikal', 'editor'));
alter table public.profiles enable row level security;

create or replace function public.app_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_superadmin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'superadmin' from public.profiles where id = auth.uid()), false)
$$;

-- admin = superadmin atau admin (doktor penyemak)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('superadmin', 'admin') from public.profiles where id = auth.uid()), false)
$$;

-- pengurus maklumat klinik = superadmin, admin atau pendaftar
create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('superadmin', 'admin', 'pendaftar') from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('superadmin', 'admin', 'pendaftar', 'editor') from public.profiles where id = auth.uid()), false)
$$;

-- Jemputan: superadmin mencipta jemputan (emel + peranan); sistem menjana kod.
-- Kakitangan mendaftar sendiri di /admin dengan emel yang sama + kod tersebut.
create table if not exists public.staff_invites (
  id uuid primary key default gen_random_uuid(),
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),   -- NULL = sebarang emel (bootstrap sahaja)
  full_name text check (char_length(full_name) <= 120),
  role text not null,
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  used_by uuid,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.staff_invites drop constraint if exists staff_invites_role_check;
alter table public.staff_invites add constraint staff_invites_role_check check (role in ('superadmin', 'admin', 'pendaftar', 'klinikal', 'editor'));
alter table public.staff_invites enable row level security;
drop policy if exists "jemputan: superadmin" on public.staff_invites;
create policy "jemputan: superadmin" on public.staff_invites for all to authenticated
  using (public.is_superadmin()) with check (public.is_superadmin());

-- Pendaftaran HANYA melalui jemputan yang sah (emel + kod, belum digunakan, belum tamat).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_code text := upper(btrim(coalesce(new.raw_user_meta_data ->> 'invite_code', '')));
  v_inv public.staff_invites%rowtype;
begin
  select * into v_inv from public.staff_invites i
   where i.code = v_code and i.used_at is null and i.expires_at > now()
     and (i.email is null or lower(i.email) = lower(new.email))
   limit 1
   for update;
  if v_inv.id is null then
    raise exception 'INVITE_REQUIRED: Pendaftaran memerlukan jemputan yang sah.';
  end if;
  update public.staff_invites set used_at = now(), used_by = new.id where id = v_inv.id;
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(nullif(btrim(v_inv.full_name), ''), nullif(btrim(new.raw_user_meta_data ->> 'full_name'), '')), v_inv.role)
  on conflict (id) do update set role = excluded.role, full_name = coalesce(excluded.full_name, public.profiles.full_name);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

drop policy if exists "profil: baca sendiri atau admin" on public.profiles;
create policy "profil: baca sendiri atau admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

drop policy if exists "profil: admin kemas kini" on public.profiles;
drop policy if exists "profil: superadmin kemas kini" on public.profiles;
create policy "profil: superadmin kemas kini" on public.profiles
  for update to authenticated using (public.is_superadmin()) with check (public.is_superadmin());

-- Kekalkan sekurang-kurangnya seorang superadmin.
drop trigger if exists trg_protect_last_admin on public.profiles;
drop function if exists public.protect_last_admin();
create or replace function public.protect_last_superadmin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.role = 'superadmin' and (tg_op = 'DELETE' or coalesce(new.role, '') <> 'superadmin')
     and (select count(*) from public.profiles where role = 'superadmin') <= 1 then
    raise exception 'Sekurang-kurangnya seorang superadmin diperlukan.';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists trg_protect_last_superadmin on public.profiles;
create trigger trg_protect_last_superadmin before update or delete on public.profiles
  for each row execute function public.protect_last_superadmin();

-- Superadmin memadam akaun kakitangan (contoh: berhenti kerja atau lupa kata laluan
-- – padam, kemudian hantar jemputan baharu).
create or replace function public.admin_delete_user(target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then
    raise exception 'Tidak dibenarkan.';
  end if;
  if target = auth.uid() then
    raise exception 'Anda tidak boleh memadam akaun sendiri.';
  end if;
  delete from auth.users where id = target;
end $$;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- Akaun NAMA PENGGUNA (tanpa emel): log masuk dengan nama pengguna + kata laluan.
-- Nama pengguna disimpan sebagai emel dalaman <nama>@flooreka-health-hub.vercel.app
-- (tiada emel dihantar). Hanya superadmin boleh mencipta akaun & menetapkan semula kata laluan.
create or replace function public._staff_create_user(p_username text, p_full_name text, p_role text, p_password text)
returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare
  v_user text := lower(btrim(coalesce(p_username, '')));
  v_email text;
  v_id uuid := gen_random_uuid();
  v_code text;
begin
  if v_user !~ '^[a-z0-9][a-z0-9._-]{1,29}$' then
    raise exception 'Nama pengguna tidak sah (2–30 aksara: huruf, nombor, titik, sengkang).';
  end if;
  if char_length(coalesce(p_password, '')) < 8 then
    raise exception 'Kata laluan mesti sekurang-kurangnya 8 aksara.';
  end if;
  if p_role not in ('superadmin', 'admin', 'pendaftar', 'klinikal', 'editor') then
    raise exception 'Peranan tidak sah.';
  end if;
  v_email := v_user || '@flooreka-health-hub.vercel.app';
  if exists (select 1 from auth.users where lower(email) = v_email) then
    raise exception 'Nama pengguna sudah digunakan.';
  end if;
  -- Guna aliran jemputan sedia ada supaya profil & peranan dicipta oleh handle_new_user()
  insert into public.staff_invites (email, full_name, role, expires_at)
  values (v_email, nullif(btrim(p_full_name), ''), p_role, now() + interval '10 minutes')
  returning code into v_code;
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_sso_user, is_anonymous)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    crypt(p_password, gen_salt('bf', 10)), now(), '', '', '', '', '', '', '', '',
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('invite_code', v_code, 'full_name', nullif(btrim(p_full_name), ''), 'username', v_user),
    now(), now(), false, false);
  insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), v_id, v_id::text, 'email',
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true, 'phone_verified', false), null, now(), now());
  return v_id;
end $$;
revoke all on function public._staff_create_user(text, text, text, text) from public, anon, authenticated;

create or replace function public.admin_create_staff_account(p_username text, p_full_name text, p_role text, p_password text)
returns uuid language plpgsql security definer set search_path = public as $$
begin
  if not public.is_superadmin() then
    raise exception 'Tidak dibenarkan.';
  end if;
  return public._staff_create_user(p_username, p_full_name, p_role, p_password);
end $$;
revoke all on function public.admin_create_staff_account(text, text, text, text) from public, anon;
grant execute on function public.admin_create_staff_account(text, text, text, text) to authenticated;

create or replace function public.admin_set_staff_password(target uuid, p_password text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.is_superadmin() then
    raise exception 'Tidak dibenarkan.';
  end if;
  if target = auth.uid() then
    raise exception 'Tukar kata laluan anda sendiri di Akaun Saya.';
  end if;
  if char_length(coalesce(p_password, '')) < 8 then
    raise exception 'Kata laluan mesti sekurang-kurangnya 8 aksara.';
  end if;
  update auth.users set encrypted_password = crypt(p_password, gen_salt('bf', 10)), updated_at = now() where id = target;
  if not found then raise exception 'Akaun tidak dijumpai.'; end if;
end $$;
revoke all on function public.admin_set_staff_password(uuid, text) from public, anon;
grant execute on function public.admin_set_staff_password(uuid, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 2. FUNGSI UTILITI
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create or replace function public.my_today() returns date
language sql stable as $$ select (now() at time zone 'Asia/Kuala_Lumpur')::date $$;

-- -----------------------------------------------------------------------------
-- 3. TETAPAN KLINIK (satu baris sahaja)
-- -----------------------------------------------------------------------------
create table if not exists public.clinic_settings (
  id int primary key default 1 check (id = 1),
  operating_hours jsonb,                 -- {"1":{"closed":false,"sessions":[{"open":"08:00","close":"22:00"}]}, ...}
  hours_note text check (char_length(hours_note) <= 500),
  emergency_banner text check (char_length(emergency_banner) <= 300),
  emergency_active boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid()
);
insert into public.clinic_settings (id) values (1) on conflict (id) do nothing;
alter table public.clinic_settings enable row level security;
drop trigger if exists trg_settings_updated on public.clinic_settings;
create trigger trg_settings_updated before update on public.clinic_settings for each row execute function public.set_updated_at();

drop policy if exists "tetapan: baca awam" on public.clinic_settings;
create policy "tetapan: baca awam" on public.clinic_settings for select using (true);
drop policy if exists "tetapan: admin kemas kini" on public.clinic_settings;
drop policy if exists "tetapan: pengurus kemas kini" on public.clinic_settings;
create policy "tetapan: pengurus kemas kini" on public.clinic_settings for update to authenticated using (public.is_manager()) with check (public.is_manager());

-- -----------------------------------------------------------------------------
-- 4. PERKHIDMATAN & DOKTOR
-- -----------------------------------------------------------------------------
create table if not exists public.services (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  name text not null check (char_length(name) between 2 and 120),
  name_en text check (char_length(name_en) <= 120),
  icon text not null default 'Stethoscope',
  description text check (char_length(description) <= 600),
  details text check (char_length(details) <= 2000),
  image_url text check (image_url is null or image_url ~ '^https://'),
  confirmed boolean not null default false,          -- dipaparkan kepada umum HANYA jika true
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.services add column if not exists promo text check (promo is null or promo ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.services enable row level security;
drop trigger if exists trg_services_updated on public.services;
create trigger trg_services_updated before update on public.services for each row execute function public.set_updated_at();
drop policy if exists "servis: baca" on public.services;
create policy "servis: baca" on public.services for select using (confirmed or public.is_staff());
drop policy if exists "servis: admin tulis" on public.services;
drop policy if exists "servis: pengurus tulis" on public.services;
create policy "servis: pengurus tulis" on public.services for all to authenticated using (public.is_manager()) with check (public.is_manager());

-- Data awal perkhidmatan, promosi & waktu operasi: lihat supabase/seed.sql

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  title text check (char_length(title) <= 120),
  qualifications text check (char_length(qualifications) <= 300),
  photo_url text check (photo_url is null or photo_url ~ '^https://'),
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.doctors enable row level security;
drop trigger if exists trg_doctors_updated on public.doctors;
create trigger trg_doctors_updated before update on public.doctors for each row execute function public.set_updated_at();
drop policy if exists "doktor: baca" on public.doctors;
create policy "doktor: baca" on public.doctors for select using (active or public.is_staff());
drop policy if exists "doktor: admin tulis" on public.doctors;
drop policy if exists "doktor: pengurus tulis" on public.doctors;
create policy "doktor: pengurus tulis" on public.doctors for all to authenticated using (public.is_manager()) with check (public.is_manager());

-- -----------------------------------------------------------------------------
-- 5. PROMOSI & PENGUMUMAN
-- -----------------------------------------------------------------------------
create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 150),
  description text check (char_length(description) <= 2000),
  type text not null default 'lain',
  poster_url text check (poster_url is null or poster_url ~ '^https://'),
  start_date date,
  end_date date,
  whatsapp_message text check (char_length(whatsapp_message) <= 500),
  active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);
alter table public.promotions drop constraint if exists promotions_type_check;
alter table public.promotions add constraint promotions_type_check check (type in ('pakej','ujian','saringan','vaksinasi','program','kempen','waktu','cuti','komuniti','lain'));
-- Medan halaman butiran promosi (/promosi/<slug>)
alter table public.promotions
  add column if not exists slug text unique check (slug is null or (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80)),
  add column if not exists summary text check (char_length(summary) <= 600),
  add column if not exists prices text check (char_length(prices) <= 2000),          -- "Nama | harga | harga asal", "# Kumpulan"
  add column if not exists excludes_consultation boolean not null default false,
  add column if not exists includes text check (char_length(includes) <= 4000),      -- "# Kumpulan" + satu item setiap baris
  add column if not exists about text[] not null default '{}',
  add column if not exists emergency boolean not null default false,
  add column if not exists related text[] not null default '{}',                     -- "Label | /pautan"
  add column if not exists keywords text[] not null default '{}',
  add column if not exists poster2_url text check (poster2_url is null or poster2_url ~ '^https://'),
  add column if not exists poster_alt text check (char_length(poster_alt) <= 300),
  add column if not exists kkliu text check (char_length(kkliu) <= 40);
alter table public.promotions enable row level security;
drop trigger if exists trg_promotions_updated on public.promotions;
create trigger trg_promotions_updated before update on public.promotions for each row execute function public.set_updated_at();
drop policy if exists "promosi: baca" on public.promotions;
create policy "promosi: baca" on public.promotions for select using (
  (active and (start_date is null or start_date <= public.my_today()) and (end_date is null or end_date >= public.my_today()))
  or public.is_staff()
);
drop policy if exists "promosi: admin tulis" on public.promotions;
drop policy if exists "promosi: pengurus tulis" on public.promotions;
create policy "promosi: pengurus tulis" on public.promotions for all to authenticated using (public.is_manager()) with check (public.is_manager());

-- -----------------------------------------------------------------------------
-- 6. KANDUNGAN DENGAN ALIRAN KERJA DRAF → SEMAKAN → TERBIT
--    Editor boleh mencipta & menyunting draf/semakan. Hanya ADMIN (doktor
--    penyemak) boleh menerbitkan atau mengubah kandungan yang telah diterbitkan.
-- -----------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  title text not null check (char_length(title) between 2 and 150),
  title_en text check (char_length(title_en) <= 150),
  category text not null check (category in ('penyakit-lazim','penyakit-tidak-berjangkit','penyakit-berjangkit','kesihatan-keluarga')),
  summary text not null check (char_length(summary) <= 400),
  keywords text[] not null default '{}',
  what text not null check (char_length(what) <= 3000),
  causes text[] not null default '{}',
  symptoms text[] not null default '{}',
  prevention text[] not null default '{}',
  home_care text[] not null default '{}',
  see_doctor text[] not null default '{}',
  danger text[] not null default '{}',
  "references" jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft','review','published')),
  reviewed_by text,
  last_reviewed date,
  published_at timestamptz,
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  category text not null check (char_length(category) <= 60),
  body text not null check (char_length(body) <= 4000),
  source_title text not null check (char_length(source_title) <= 200),   -- sumber rasmi WAJIB
  source_url text check (source_url is null or source_url ~ '^https?://'),
  published_at date not null default public.my_today(),
  emergency boolean not null default false,
  status text not null default 'draft' check (status in ('draft','review','published')),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('kanak-kanak','keluarga','pemakanan','berjangkit','kronik','pertolongan-cemas','mental','warga-emas','ubat','umum')),
  level int not null check (level between 1 and 3),
  question text not null check (char_length(question) between 5 and 400),
  options text[] not null check (array_length(options, 1) between 2 and 6),
  answer int not null check (answer >= 0 and answer < 6),
  explanation text not null check (char_length(explanation) <= 1000),
  status text not null default 'draft' check (status in ('draft','review','published')),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (answer < array_length(options, 1))
);

create table if not exists public.tips (
  id uuid primary key default gen_random_uuid(),
  text text not null check (char_length(text) between 5 and 300),
  theme text not null default 'Umum' check (char_length(theme) <= 60),
  source_title text not null check (char_length(source_title) <= 200),
  source_url text check (source_url is null or source_url ~ '^https?://'),
  status text not null default 'draft' check (status in ('draft','review','published')),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['articles','news','quiz_questions','tips'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists trg_%s_updated on public.%I', t, t);
    execute format('create trigger trg_%s_updated before update on public.%I for each row execute function public.set_updated_at()', t, t);
    execute format('drop policy if exists "kandungan: baca" on public.%I', t);
    execute format('create policy "kandungan: baca" on public.%I for select using (status = ''published'' or public.is_staff())', t);
    execute format('drop policy if exists "kandungan: staf cipta" on public.%I', t);
    execute format('create policy "kandungan: staf cipta" on public.%I for insert to authenticated with check (public.is_staff() and (status <> ''published'' or public.is_admin()))', t);
    execute format('drop policy if exists "kandungan: staf kemas kini" on public.%I', t);
    execute format('create policy "kandungan: staf kemas kini" on public.%I for update to authenticated using (public.is_admin() or (public.is_staff() and status <> ''published'')) with check (public.is_admin() or (public.is_staff() and status <> ''published''))', t);
    execute format('drop policy if exists "kandungan: admin padam" on public.%I', t);
    execute format('create policy "kandungan: admin padam" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- Tarikh terbit artikel diisi automatik semasa diterbitkan
create or replace function public.article_publish_stamp() returns trigger
language plpgsql as $$
begin
  if new.status = 'published' and (old is null or old.status <> 'published') then
    new.published_at = coalesce(new.published_at, now());
    new.last_reviewed = coalesce(new.last_reviewed, public.my_today());
  end if;
  return new;
end $$;
drop trigger if exists trg_article_publish on public.articles;
create trigger trg_article_publish before insert or update on public.articles for each row execute function public.article_publish_stamp();

-- -----------------------------------------------------------------------------
-- 7. KANDUNGAN MOD RUANG MENUNGGU
-- -----------------------------------------------------------------------------
create table if not exists public.waiting_room_slides (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'custom' check (kind in ('custom','fact','tip','promo')),
  title text not null check (char_length(title) between 2 and 150),
  body text check (char_length(body) <= 800),
  image_url text check (image_url is null or image_url ~ '^https://'),
  active boolean not null default true,
  sort int not null default 0,
  duration_sec int check (duration_sec between 5 and 120),
  updated_at timestamptz not null default now()
);
alter table public.waiting_room_slides enable row level security;
drop trigger if exists trg_slides_updated on public.waiting_room_slides;
create trigger trg_slides_updated before update on public.waiting_room_slides for each row execute function public.set_updated_at();
drop policy if exists "slaid: baca" on public.waiting_room_slides;
create policy "slaid: baca" on public.waiting_room_slides for select using (active or public.is_staff());
drop policy if exists "slaid: staf tulis" on public.waiting_room_slides;
create policy "slaid: staf tulis" on public.waiting_room_slides for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- -----------------------------------------------------------------------------
-- 8. ANALITIK AGREGAT (tanpa maklumat peribadi)
-- -----------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id bigserial primary key,
  event text not null check (event in ('page_view','article_view','search','game_play','quiz_complete','whatsapp_click','call_click','navigation_click','promo_click','tip_share','review_click')),
  target text not null default '' check (char_length(target) <= 80),
  value int check (value between 0 and 100),
  created_at timestamptz not null default now()
);
-- Kemas kini: benarkan 'review_click' (klik butang Ulasan Google) pada pangkalan data sedia ada.
alter table public.analytics_events drop constraint if exists analytics_events_event_check;
alter table public.analytics_events add constraint analytics_events_event_check
  check (event in ('page_view','article_view','search','game_play','quiz_complete','whatsapp_click','call_click','navigation_click','promo_click','tip_share','review_click'));
create index if not exists analytics_events_created_idx on public.analytics_events (created_at);
create index if not exists analytics_events_event_idx on public.analytics_events (event, created_at);
alter table public.analytics_events enable row level security;

drop policy if exists "analitik: rekod tanpa nama" on public.analytics_events;
create policy "analitik: rekod tanpa nama" on public.analytics_events for insert to anon, authenticated
  with check (char_length(target) <= 80 and created_at > now() - interval '1 minute' and created_at < now() + interval '1 minute');
drop policy if exists "analitik: staf baca" on public.analytics_events;
create policy "analitik: staf baca" on public.analytics_events for select to authenticated using (public.is_staff());

-- Had kadar global ringkas untuk mengelakkan penyalahgunaan (1,200 peristiwa seminit).
create or replace function public.analytics_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.analytics_events where created_at > now() - interval '1 minute') > 1200 then
    return null; -- abaikan secara senyap
  end if;
  return new;
end $$;
drop trigger if exists trg_analytics_rate on public.analytics_events;
create trigger trg_analytics_rate before insert on public.analytics_events for each row execute function public.analytics_rate_limit();

-- Ringkasan untuk papan pemuka admin
create or replace function public.analytics_summary(days int default 30) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare since timestamptz := now() - make_interval(days => greatest(1, least(days, 365)));
        result jsonb;
begin
  if not public.is_staff() then
    raise exception 'Tidak dibenarkan';
  end if;
  select jsonb_build_object(
    'since', since,
    'totals', coalesce((select jsonb_object_agg(event, c) from (select event, count(*) c from analytics_events where created_at >= since group by event) x), '{}'::jsonb),
    'quiz_avg', (select round(avg(value)) from analytics_events where event = 'quiz_complete' and created_at >= since),
    'top', coalesce((select jsonb_object_agg(event, items) from (
        select event, jsonb_agg(jsonb_build_object('target', target, 'count', c) order by c desc) items
        from (select event, target, count(*) c, row_number() over (partition by event order by count(*) desc) rn
              from analytics_events where created_at >= since and target <> '' group by event, target) y
        where rn <= 10 group by event) z), '{}'::jsonb),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('day', d, 'views', c) order by d) from (
        select (created_at at time zone 'Asia/Kuala_Lumpur')::date d, count(*) c from analytics_events
        where event = 'page_view' and created_at >= since group by 1) w), '[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.analytics_summary(int) from public, anon;
grant execute on function public.analytics_summary(int) to authenticated;

-- -----------------------------------------------------------------------------
-- 9. STORAN POSTER & GAMBAR (bucket awam untuk bacaan sahaja)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/png','image/jpeg','image/webp'];

drop policy if exists "media: staf muat naik" on storage.objects;
create policy "media: staf muat naik" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_staff());
drop policy if exists "media: staf kemas kini" on storage.objects;
create policy "media: staf kemas kini" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_staff());
drop policy if exists "media: admin padam" on storage.objects;
drop policy if exists "media: pengurus padam" on storage.objects;
create policy "media: pengurus padam" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_manager());

-- -----------------------------------------------------------------------------
-- 9b. DOKUMEN KLINIK (surat & laporan pesakit di portal kakitangan)
--   - Maklumat pesakit TIDAK disimpan di pangkalan data: borang diisi dan dicetak /
--     dijana PDF dalam pelayar sahaja.
--   - Hanya senarai doktor penandatangan (nama + no. MMC) dan maklumat kepala surat
--     disimpan, boleh dibaca oleh superadmin, admin, pendaftar & anggota klinikal.
-- -----------------------------------------------------------------------------
create or replace function public.is_doc_user() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role in ('superadmin', 'admin', 'pendaftar', 'klinikal') from public.profiles where id = auth.uid()), false)
$$;

create table if not exists public.document_doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  mmc_no text check (char_length(mmc_no) <= 40),
  active boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.document_doctors enable row level security;
drop trigger if exists trg_document_doctors_updated on public.document_doctors;
create trigger trg_document_doctors_updated before update on public.document_doctors for each row execute function public.set_updated_at();
drop policy if exists "doktor dokumen: baca" on public.document_doctors;
create policy "doktor dokumen: baca" on public.document_doctors for select to authenticated using (public.is_doc_user());
drop policy if exists "doktor dokumen: pengurus tulis" on public.document_doctors;
create policy "doktor dokumen: pengurus tulis" on public.document_doctors for all to authenticated using (public.is_manager()) with check (public.is_manager());

create table if not exists public.document_settings (
  id int primary key default 1 check (id = 1),
  clinic_name text not null default 'POLIKLINIK FLOOREKA TERAS JERNANG' check (char_length(clinic_name) <= 120),
  address text not null default 'No. 43 (GF), Jalan Jernang Jaya 1, Taman Jernang Jaya, 43000 Kajang, Selangor' check (char_length(address) <= 250),
  phone text check (char_length(phone) <= 80),
  email text check (char_length(email) <= 120),
  updated_at timestamptz not null default now()
);
alter table public.document_settings enable row level security;
drop trigger if exists trg_document_settings_updated on public.document_settings;
create trigger trg_document_settings_updated before update on public.document_settings for each row execute function public.set_updated_at();
drop policy if exists "tetapan dokumen: baca" on public.document_settings;
create policy "tetapan dokumen: baca" on public.document_settings for select to authenticated using (public.is_doc_user());
drop policy if exists "tetapan dokumen: pengurus kemas kini" on public.document_settings;
create policy "tetapan dokumen: pengurus kemas kini" on public.document_settings for update to authenticated using (public.is_manager()) with check (public.is_manager());
-- Nilai awal diambil daripada templat laporan makmal klinik (boleh diubah di portal)
insert into public.document_settings (id, phone, email) values (1, '+6017-402 9984', 'poliklinikflooreka.tj@gmail.com')
on conflict (id) do nothing;

-- -----------------------------------------------------------------------------
-- 9c. PROGRAM PENGURUSAN BERAT BADAN (MOUNJARO) – portal kakitangan sahaja
--   Data pesakit hanya boleh dibaca/ditulis oleh kakitangan log masuk (is_doc_user).
--   Padam hanya oleh admin/superadmin. Fail (gambar/PDF susulan & body fat) dalam
--   bucket PERIBADI 'wm-files' – dibuka melalui pautan bertandatangan sahaja.
-- -----------------------------------------------------------------------------
create table if not exists public.wm_patients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  ic text check (char_length(ic) <= 30),
  phone text check (char_length(phone) <= 30),
  sex text check (sex in ('L', 'P')),
  dob date,
  height_cm numeric(5,1) check (height_cm between 80 and 250),
  start_date date,
  target_weight_kg numeric(5,1) check (target_weight_kg between 20 and 400),
  status text not null default 'aktif' check (status in ('aktif', 'berhenti', 'tamat')),
  notes text check (char_length(notes) <= 2000),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.wm_visits (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.wm_patients (id) on delete cascade,
  visit_date date not null,
  weight_kg numeric(5,1) check (weight_kg between 20 and 400),
  body_fat_pct numeric(4,1) check (body_fat_pct between 1 and 80),
  fat_mass_kg numeric(5,1) check (fat_mass_kg between 1 and 300),
  muscle_mass_kg numeric(5,1) check (muscle_mass_kg between 5 and 150),
  visceral_fat numeric(4,1) check (visceral_fat between 1 and 60),
  body_water_pct numeric(4,1) check (body_water_pct between 10 and 90),
  bmr_kcal int check (bmr_kcal between 500 and 5000),
  metabolic_age int check (metabolic_age between 10 and 100),
  waist_cm numeric(5,1) check (waist_cm between 40 and 250),
  sbp int check (sbp between 60 and 260),
  dbp int check (dbp between 30 and 160),
  dose_mg numeric(4,1) check (dose_mg in (2.5, 5, 7.5, 10, 12.5, 15)),
  side_effects text[] not null default '{}',
  missed_doses int check (missed_doses between 0 and 10),
  notes text check (char_length(notes) <= 1000),
  source text not null default 'manual' check (source in ('manual', 'ocr', 'import')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wm_visits_patient_date on public.wm_visits (patient_id, visit_date);
create table if not exists public.wm_files (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.wm_patients (id) on delete cascade,
  visit_id uuid references public.wm_visits (id) on delete set null,
  kind text not null check (kind in ('fup', 'bodyfat', 'lain')),
  path text not null unique,
  file_name text check (char_length(file_name) <= 200),
  mime text,
  size_bytes int,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists wm_files_patient on public.wm_files (patient_id);
do $$
declare t text;
begin
  foreach t in array array['wm_patients', 'wm_visits', 'wm_files'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "wm: baca" on public.%I', t);
    execute format('create policy "wm: baca" on public.%I for select to authenticated using (public.is_doc_user())', t);
    execute format('drop policy if exists "wm: cipta" on public.%I', t);
    execute format('create policy "wm: cipta" on public.%I for insert to authenticated with check (public.is_doc_user())', t);
    execute format('drop policy if exists "wm: kemas kini" on public.%I', t);
    execute format('create policy "wm: kemas kini" on public.%I for update to authenticated using (public.is_doc_user()) with check (public.is_doc_user())', t);
    execute format('drop policy if exists "wm: padam" on public.%I', t);
    execute format('create policy "wm: padam" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;
drop trigger if exists trg_wm_patients_updated on public.wm_patients;
create trigger trg_wm_patients_updated before update on public.wm_patients for each row execute function public.set_updated_at();
drop trigger if exists trg_wm_visits_updated on public.wm_visits;
create trigger trg_wm_visits_updated before update on public.wm_visits for each row execute function public.set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('wm-files', 'wm-files', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 10485760, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
drop policy if exists "wm-files: baca" on storage.objects;
create policy "wm-files: baca" on storage.objects for select to authenticated using (bucket_id = 'wm-files' and public.is_doc_user());
drop policy if exists "wm-files: muat naik" on storage.objects;
create policy "wm-files: muat naik" on storage.objects for insert to authenticated with check (bucket_id = 'wm-files' and public.is_doc_user());
drop policy if exists "wm-files: padam" on storage.objects;
create policy "wm-files: padam" on storage.objects for delete to authenticated using (bucket_id = 'wm-files' and public.is_admin());

-- -----------------------------------------------------------------------------
-- 10. SUPERADMIN PERTAMA (sekali sahaja)
--   1) Cipta jemputan bootstrap (kod dijana automatik):
--        insert into public.staff_invites (email, role, full_name)
--        values ('emel.anda@contoh.com', 'superadmin', 'Nama Anda') returning code;
--   2) Buka /admin → "Daftar dengan kod jemputan" → isi emel, kata laluan & kod.
--   3) Selepas itu, superadmin menjemput kakitangan lain melalui menu "Pengguna & Jemputan".
-- -----------------------------------------------------------------------------
