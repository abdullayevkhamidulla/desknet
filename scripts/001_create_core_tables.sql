-- Create profiles table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text,
  last_name text,
  role text not null default 'engineer', -- 'engineer' or 'recruiter' or 'admin'
  country text,
  bio text,
  avatar_url text,
  profile_setup_complete boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create engineers profile extension table
create table if not exists public.engineer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  experience_years integer,
  hourly_rate integer,
  portfolio_url text,
  github_url text,
  linkedin_url text,
  skills jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id)
);

-- Create jobs table
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  recruiter_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  budget_min integer,
  budget_max integer,
  required_skills jsonb default '[]'::jsonb,
  experience_level text, -- 'junior', 'mid', 'senior'
  job_type text default 'remote', -- 'remote', 'onsite', 'hybrid'
  status text default 'open', -- 'open', 'in_progress', 'closed'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create job applications table
create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  engineer_id uuid not null references public.profiles(id) on delete cascade,
  cover_letter text,
  status text default 'pending', -- 'pending', 'accepted', 'rejected', 'withdrawn'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(job_id, engineer_id)
);

-- Create messages table
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete set null,
  content text not null,
  read boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create news/announcements table
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  category text, -- 'update', 'feature', 'maintenance'
  author_id uuid references public.profiles(id) on delete set null,
  published boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.engineer_profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.job_applications enable row level security;
alter table public.messages enable row level security;
alter table public.announcements enable row level security;

-- RLS Policies for profiles table
create policy "Users can view all profiles" on public.profiles
  for select using (true);

create policy "Users can update their own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Users can insert their own profile" on public.profiles
  for insert with check (auth.uid() = id);

-- RLS Policies for engineer_profiles table
create policy "Engineer profiles are viewable by all" on public.engineer_profiles
  for select using (true);

create policy "Users can update their own engineer profile" on public.engineer_profiles
  for update using (auth.uid() = user_id);

create policy "Users can insert their own engineer profile" on public.engineer_profiles
  for insert with check (auth.uid() = user_id);

-- RLS Policies for jobs table
create policy "Anyone can view open jobs" on public.jobs
  for select using (status = 'open' or auth.uid() = recruiter_id);

create policy "Recruiters can create jobs" on public.jobs
  for insert with check (auth.uid() = recruiter_id);

create policy "Job creators can update their jobs" on public.jobs
  for update using (auth.uid() = recruiter_id);

create policy "Job creators can delete their jobs" on public.jobs
  for delete using (auth.uid() = recruiter_id);

-- RLS Policies for job_applications table
create policy "Users can view their own applications" on public.job_applications
  for select using (auth.uid() = engineer_id or auth.uid() = (select recruiter_id from public.jobs where id = job_id));

create policy "Engineers can apply for jobs" on public.job_applications
  for insert with check (auth.uid() = engineer_id);

create policy "Applicants can update their applications" on public.job_applications
  for update using (auth.uid() = engineer_id);

-- RLS Policies for messages table
create policy "Users can view their messages" on public.messages
  for select using (auth.uid() = sender_id or auth.uid() = recipient_id);

create policy "Users can send messages" on public.messages
  for insert with check (auth.uid() = sender_id);

create policy "Users can update their received messages" on public.messages
  for update using (auth.uid() = recipient_id);

-- RLS Policies for announcements table
create policy "Anyone can view announcements" on public.announcements
  for select using (published = true or auth.uid() = author_id);

create policy "Admins can manage announcements" on public.announcements
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );
