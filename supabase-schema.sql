-- MemoryNest — Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "pgcrypto";

-- ── profiles ─────────────────────────────────
create table if not exists profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  full_name  text not null,
  role       text not null check (role in ('patient', 'caregiver')),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
create policy "Users can read own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- ── patients ─────────────────────────────────
create table if not exists patients (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  age              integer not null,
  notes            text,
  favourite_food   text,
  favourite_song   text,
  favourite_hobby  text,
  favourite_place  text,
  created_at       timestamptz not null default now()
);

alter table patients enable row level security;

-- ── caregiver_patient_relationships ───────────
create table if not exists caregiver_patient_relationships (
  id             uuid primary key default gen_random_uuid(),
  caregiver_id   uuid not null references auth.users(id) on delete cascade,
  patient_id     uuid not null references patients(id) on delete cascade,
  relationship   text not null default 'caregiver',
  unique(caregiver_id, patient_id)
);

alter table caregiver_patient_relationships enable row level security;

create policy "Caregivers can read own relationships" on caregiver_patient_relationships
  for select using (auth.uid() = caregiver_id);
create policy "Caregivers can insert relationships" on caregiver_patient_relationships
  for insert with check (auth.uid() = caregiver_id);

-- Patients access their own data via RLS helper
-- Only caregivers linked via caregiver_patient_relationships can access patient data.
-- The previous "or role = patient" branch has been removed — patients no longer
-- sign in directly; caregivers view patients on their behalf.
create or replace function is_authorized_for_patient(patient_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from caregiver_patient_relationships
    where caregiver_id = auth.uid() and caregiver_patient_relationships.patient_id = $1
  );
$$;

create policy "Authorized users can read patients" on patients
  for select using (is_authorized_for_patient(id));
create policy "Authorized users can update patients" on patients
  for update using (is_authorized_for_patient(id));
create policy "Authorized users can insert patients" on patients
  for insert with check (true);

-- ── patient_invitations ───────────────────────
create table if not exists patient_invitations (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references patients(id) on delete cascade,
  code        text not null unique,
  created_by  uuid not null references auth.users(id),
  used        boolean not null default false,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

alter table patient_invitations enable row level security;
create policy "Anyone can read invitations by code" on patient_invitations
  for select using (true);
create policy "Caregivers can insert invitations" on patient_invitations
  for insert with check (auth.uid() = created_by);
create policy "Anyone can update (mark used)" on patient_invitations
  for update using (true);

-- ── family_members ────────────────────────────
create table if not exists family_members (
  id           uuid primary key default gen_random_uuid(),
  patient_id   uuid not null references patients(id) on delete cascade,
  name         text not null,
  relationship text not null,
  photo_path   text
);

alter table family_members enable row level security;
create policy "Authorized users can manage family_members" on family_members
  for all using (is_authorized_for_patient(patient_id));

-- ── memories ─────────────────────────────────
create table if not exists memories (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references patients(id) on delete cascade,
  title       text not null,
  category    text not null,
  people      text[] not null default '{}',
  year        text,
  description text,
  photo_path  text,
  created_at  timestamptz not null default now()
);

alter table memories enable row level security;
create policy "Authorized users can manage memories" on memories
  for all using (is_authorized_for_patient(patient_id));

-- ── routines ─────────────────────────────────
create table if not exists routines (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references patients(id) on delete cascade,
  title       text not null,
  time        time not null,
  created_at  timestamptz not null default now()
);

alter table routines enable row level security;
create policy "Authorized users can manage routines" on routines
  for all using (is_authorized_for_patient(patient_id));

-- ── routine_completions ───────────────────────
create table if not exists routine_completions (
  id               uuid primary key default gen_random_uuid(),
  routine_id       uuid not null references routines(id) on delete cascade,
  patient_id       uuid not null references patients(id) on delete cascade,
  completed_at     timestamptz not null default now(),
  completion_date  date not null default current_date
);

alter table routine_completions enable row level security;
create policy "Authorized users can manage routine_completions" on routine_completions
  for all using (is_authorized_for_patient(patient_id));

-- ── moods ─────────────────────────────────────
create table if not exists moods (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references patients(id) on delete cascade,
  mood        text not null check (mood in ('happy','calm','sad','confused','anxious')),
  created_at  timestamptz not null default now()
);

alter table moods enable row level security;
create policy "Authorized users can manage moods" on moods
  for all using (is_authorized_for_patient(patient_id));

-- ── game_sessions ─────────────────────────────
create table if not exists game_sessions (
  id               uuid primary key default gen_random_uuid(),
  patient_id       uuid not null references patients(id) on delete cascade,
  game_type        text not null,
  difficulty       integer not null default 1,
  correct_answers  integer not null default 0,
  incorrect_answers integer not null default 0,
  created_at       timestamptz not null default now()
);

alter table game_sessions enable row level security;
create policy "Authorized users can manage game_sessions" on game_sessions
  for all using (is_authorized_for_patient(patient_id));

-- ── caregiver_notes ───────────────────────────
create table if not exists caregiver_notes (
  id           uuid primary key default gen_random_uuid(),
  patient_id   uuid not null references patients(id) on delete cascade,
  caregiver_id uuid not null references auth.users(id) on delete cascade,
  category     text not null,
  observation  text not null,
  created_at   timestamptz not null default now()
);

alter table caregiver_notes enable row level security;
create policy "Authorized users can manage caregiver_notes" on caregiver_notes
  for all using (is_authorized_for_patient(patient_id));

-- ── care_contacts ─────────────────────────────
create table if not exists care_contacts (
  id           uuid primary key default gen_random_uuid(),
  patient_id   uuid not null references patients(id) on delete cascade,
  contact_type text not null check (contact_type in ('primary','emergency')),
  name         text not null,
  phone        text not null
);

alter table care_contacts enable row level security;
create policy "Authorized users can manage care_contacts" on care_contacts
  for all using (is_authorized_for_patient(patient_id));

-- ── user_preferences ─────────────────────────
create table if not exists user_preferences (
  id       uuid primary key references auth.users(id) on delete cascade,
  language text not null default 'en',
  theme    text not null default 'light'
);

alter table user_preferences enable row level security;
create policy "Users can manage own preferences" on user_preferences
  for all using (auth.uid() = id);

-- ── Indexes ───────────────────────────────────
create index if not exists idx_family_members_patient on family_members(patient_id);
create index if not exists idx_memories_patient on memories(patient_id);
create index if not exists idx_routines_patient on routines(patient_id);
create index if not exists idx_routine_completions_patient_date on routine_completions(patient_id, completion_date);
create index if not exists idx_moods_patient on moods(patient_id, created_at desc);
create index if not exists idx_game_sessions_patient on game_sessions(patient_id, created_at desc);
create index if not exists idx_caregiver_notes_patient on caregiver_notes(patient_id, created_at desc);

-- ── Storage bucket ────────────────────────────
-- Create this in Supabase Dashboard → Storage:
-- Bucket name: patient-photos
-- Set to private (not public)
-- Add policy: allow authenticated users to upload/read their own paths

-- ── Auto-create profile on email confirmation ─────────────────────────────
-- When email confirmation is enabled, the first insert from the client may
-- fail (no active session → RLS blocks it). This trigger runs with SECURITY
-- DEFINER so it bypasses RLS and creates the profile as soon as the auth
-- user is confirmed.
--
-- The trigger checks for a pending profile by looking at the raw_user_meta_data
-- stored during signUp. The app stores full_name and role there as a fallback.
--
-- To use this: add `options: { data: { full_name, role } }` to the signUp call,
-- OR simply re-run the INSERT from the client after confirmation (the app does
-- this via loadProfile on session hydration).
--
-- Minimal safe trigger — only inserts if no profile exists yet:
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'User'),
    coalesce(new.raw_user_meta_data->>'role', 'caregiver')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();
