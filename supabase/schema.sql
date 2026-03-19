-- ============================================================
-- HuntJob24 — Supabase Database Schema
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ─── Enums ───────────────────────────────────────────────────────────────────

do $$ begin
  create type subscription_tier as enum ('free', 'pro', 'unlimited');
exception when duplicate_object then null; end $$;

do $$ begin
  create type account_status as enum ('active', 'pending', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type remote_preference as enum ('remote', 'hybrid', 'onsite', 'any');
exception when duplicate_object then null; end $$;

do $$ begin
  create type job_board as enum ('adzuna', 'linkedin_rss');
exception when duplicate_object then null; end $$;

do $$ begin
  create type application_status as enum (
    'queued', 'applied', 'under_review', 'interview',
    'rejected', 'offer', 'withdrawn'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_method_type as enum ('jazzcash', 'easypaisa', 'paypak', 'sadapay');
exception when duplicate_object then null; end $$;

do $$ begin
  create type payment_status as enum ('pending', 'verified', 'rejected');
exception when duplicate_object then null; end $$;

-- ─── Tables ──────────────────────────────────────────────────────────────────

-- 1. profiles
create table if not exists public.profiles (
  id                  uuid        primary key references auth.users(id) on delete cascade,
  email               text        not null unique,
  full_name           text,
  phone               text,
  location            text,
  linkedin_url        text,
  portfolio_url       text,
  bio                 text,
  subscription_tier   subscription_tier not null default 'free',
  account_status      account_status    not null default 'pending',
  is_admin            boolean     not null default false,
  applications_used   integer     not null default 0,
  applications_limit  integer     not null default 5,
  avatar_url          text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- 2. work_experience
create table if not exists public.work_experience (
  id           uuid        primary key default uuid_generate_v4(),
  user_id      uuid        not null references public.profiles(id) on delete cascade,
  company      text        not null,
  title        text        not null,
  location     text,
  start_date   date        not null,
  end_date     date,
  is_current   boolean     not null default false,
  description  text,
  technologies text[]      not null default '{}',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- 3. education
create table if not exists public.education (
  id             uuid        primary key default uuid_generate_v4(),
  user_id        uuid        not null references public.profiles(id) on delete cascade,
  institution    text        not null,
  degree         text        not null,
  field_of_study text,
  start_date     date        not null,
  end_date       date,
  is_current     boolean     not null default false,
  gpa            text,
  description    text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- 4. resumes
create table if not exists public.resumes (
  id              uuid        primary key default uuid_generate_v4(),
  user_id         uuid        not null references public.profiles(id) on delete cascade,
  name            text        not null,
  file_url        text        not null,
  file_name       text        not null,
  file_size       integer     not null,
  is_primary      boolean     not null default false,
  parsed_content  jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 5. job_preferences
create table if not exists public.job_preferences (
  id                 uuid              primary key default uuid_generate_v4(),
  user_id            uuid              not null unique references public.profiles(id) on delete cascade,
  desired_roles      text[]            not null default '{}',
  desired_locations  text[]            not null default '{}',
  remote_preference  remote_preference not null default 'any',
  salary_min         integer,
  salary_max         integer,
  employment_types   text[]            not null default '{}',
  industries         text[]            not null default '{}',
  excluded_companies text[]            not null default '{}',
  keywords           text[]            not null default '{}',
  created_at         timestamptz       not null default now(),
  updated_at         timestamptz       not null default now()
);

-- 6. job_listings
create table if not exists public.job_listings (
  id           uuid        primary key default uuid_generate_v4(),
  external_id  text        not null,
  title        text        not null,
  company      text        not null,
  location     text        not null,
  is_remote    boolean     not null default false,
  description  text        not null,
  requirements text[]      not null default '{}',
  salary_min   integer,
  salary_max   integer,
  job_board    job_board   not null,
  apply_url    text        not null,
  posted_at    timestamptz not null,
  fetched_at   timestamptz not null default now(),
  is_active    boolean     not null default true,
  created_at   timestamptz not null default now(),
  unique (external_id, job_board)
);

-- 7. applications
create table if not exists public.applications (
  id                  uuid               primary key default uuid_generate_v4(),
  user_id             uuid               not null references public.profiles(id) on delete cascade,
  job_listing_id      uuid               not null references public.job_listings(id) on delete cascade,
  status              application_status not null default 'queued',
  cover_letter        text,
  tailored_resume_url text,
  match_score         integer            check (match_score >= 0 and match_score <= 100),
  notes               text,
  applied_at          timestamptz,
  created_at          timestamptz        not null default now(),
  updated_at          timestamptz        not null default now(),
  unique (user_id, job_listing_id)
);

-- 8. payment_submissions
create table if not exists public.payment_submissions (
  id             uuid                primary key default uuid_generate_v4(),
  user_id        uuid                not null references public.profiles(id) on delete cascade,
  plan           subscription_tier   not null,
  amount         integer             not null,
  currency       text                not null default 'PKR',
  payment_method payment_method_type not null,
  transaction_id text,
  receipt_url    text,
  status         payment_status      not null default 'pending',
  admin_notes    text,
  verified_by    uuid                references public.profiles(id),
  verified_at    timestamptz,
  created_at     timestamptz         not null default now(),
  updated_at     timestamptz         not null default now()
);

-- 9. notifications
create table if not exists public.notifications (
  id         uuid        primary key default uuid_generate_v4(),
  user_id    uuid        not null references public.profiles(id) on delete cascade,
  title      text        not null,
  message    text        not null,
  type       text        not null default 'info' check (type in ('info', 'success', 'warning', 'error')),
  is_read    boolean     not null default false,
  action_url text,
  created_at timestamptz not null default now()
);

-- 10. analytics
create table if not exists public.analytics (
  id         uuid        primary key default uuid_generate_v4(),
  user_id    uuid        not null references public.profiles(id) on delete cascade,
  event      text        not null,
  properties jsonb,
  created_at timestamptz not null default now()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

create index if not exists idx_work_experience_user_id   on public.work_experience(user_id);
create index if not exists idx_education_user_id          on public.education(user_id);
create index if not exists idx_resumes_user_id            on public.resumes(user_id);
create index if not exists idx_applications_user_id       on public.applications(user_id);
create index if not exists idx_applications_status        on public.applications(status);
create index if not exists idx_applications_job_listing   on public.applications(job_listing_id);
create index if not exists idx_job_listings_job_board     on public.job_listings(job_board);
create index if not exists idx_job_listings_is_active     on public.job_listings(is_active);
create index if not exists idx_payment_submissions_user   on public.payment_submissions(user_id);
create index if not exists idx_payment_submissions_status on public.payment_submissions(status);
create index if not exists idx_notifications_user_unread  on public.notifications(user_id) where is_read = false;
create index if not exists idx_analytics_user_event       on public.analytics(user_id, event);

-- ─── Updated-at trigger ──────────────────────────────────────────────────────

create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$ begin
  create trigger set_updated_at before update on public.profiles
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger set_updated_at before update on public.work_experience
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger set_updated_at before update on public.education
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger set_updated_at before update on public.resumes
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger set_updated_at before update on public.job_preferences
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger set_updated_at before update on public.applications
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

do $$ begin
  create trigger set_updated_at before update on public.payment_submissions
    for each row execute function public.handle_updated_at();
exception when duplicate_object then null; end $$;

-- ─── Auto-create profile on signup ───────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name, account_status)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'active'
  );
  return new;
end;
$$;

do $$ begin
  create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();
exception when duplicate_object then null; end $$;

-- ─── Row Level Security ───────────────────────────────────────────────────────

alter table public.profiles           enable row level security;
alter table public.work_experience    enable row level security;
alter table public.education          enable row level security;
alter table public.resumes            enable row level security;
alter table public.job_preferences    enable row level security;
alter table public.job_listings       enable row level security;
alter table public.applications       enable row level security;
alter table public.payment_submissions enable row level security;
alter table public.notifications      enable row level security;
alter table public.analytics          enable row level security;

-- profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Admins can view all profiles"
  on public.profiles for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

create policy "Admins can update all profiles"
  on public.profiles for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- work_experience
create policy "Users manage own work experience"
  on public.work_experience for all using (auth.uid() = user_id);

-- education
create policy "Users manage own education"
  on public.education for all using (auth.uid() = user_id);

-- resumes
create policy "Users manage own resumes"
  on public.resumes for all using (auth.uid() = user_id);

-- job_preferences
create policy "Users manage own job preferences"
  on public.job_preferences for all using (auth.uid() = user_id);

-- job_listings: public read, admin write
create policy "Anyone can read active job listings"
  on public.job_listings for select using (is_active = true);

create policy "Admins can manage job listings"
  on public.job_listings for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- applications
create policy "Users manage own applications"
  on public.applications for all using (auth.uid() = user_id);

create policy "Admins can view all applications"
  on public.applications for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- payment_submissions
create policy "Users manage own payment submissions"
  on public.payment_submissions for all using (auth.uid() = user_id);

create policy "Admins can manage all payment submissions"
  on public.payment_submissions for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- notifications
create policy "Users manage own notifications"
  on public.notifications for all using (auth.uid() = user_id);

-- analytics
create policy "Users insert own analytics"
  on public.analytics for insert with check (auth.uid() = user_id);

create policy "Users read own analytics"
  on public.analytics for select using (auth.uid() = user_id);

create policy "Admins read all analytics"
  on public.analytics for select
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true));

-- ─── Storage buckets ─────────────────────────────────────────────────────────

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'resumes',
    'resumes',
    false,
    10485760, -- 10 MB
    array['application/pdf', 'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  ),
  (
    'payment-receipts',
    'payment-receipts',
    false,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  )
on conflict (id) do nothing;

-- Storage RLS policies — resumes
create policy "Users upload own resumes"
  on storage.objects for insert
  with check (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users read own resumes"
  on storage.objects for select
  using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users delete own resumes"
  on storage.objects for delete
  using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

-- Storage RLS policies — payment-receipts
create policy "Users upload own payment receipts"
  on storage.objects for insert
  with check (bucket_id = 'payment-receipts' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users read own payment receipts"
  on storage.objects for select
  using (bucket_id = 'payment-receipts' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Admins read all payment receipts"
  on storage.objects for select
  using (
    bucket_id = 'payment-receipts' and
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin = true)
  );
