-- Cougars Fit and Fuel: run this whole file once in Supabase > SQL Editor.

-- One profile per account: what the planner needs to know.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  goal text not null default 'build' check (goal in ('lose', 'build', 'perform')),
  gym text not null default 'urec' check (gym in ('urec', 'chinook', 'apartment')),
  housing text not null default 'campus' check (housing in ('campus', 'off')),
  hall text not null default 'southside' check (hall in ('southside', 'northside', 'hillside')),
  diets text[] not null default '{}',
  days int not null default 4 check (days in (3, 4, 5)),
  weight int not null default 165 check (weight between 90 and 350),
  level text not null default 'beginner' check (level in ('beginner', 'experienced')),
  tier text not null default 'free' check (tier in ('free', 'basic')),
  setup_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Each generated week. The newest one is the student's current plan.
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists plans_user_created on public.plans (user_id, created_at desc);

-- A row here means that workout, exercise or grocery item is checked off.
create table if not exists public.checks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plan_id uuid not null references public.plans (id) on delete cascade,
  item text not null,
  created_at timestamptz not null default now(),
  unique (plan_id, item)
);

-- Logged-in students may use these tables; the policies below limit them to their own rows.
grant select, insert, update, delete on public.profiles, public.plans, public.checks to authenticated;

alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.checks enable row level security;

-- Students can only see and change their own rows.
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own plans" on public.plans;
create policy "own plans" on public.plans for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own checks" on public.checks;
create policy "own checks" on public.checks for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
