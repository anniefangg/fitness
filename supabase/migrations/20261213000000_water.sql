-- Water. One row per user per local day holding the day's total in millilitres.
-- The day is the one the app was showing when the user tapped (their local day),
-- so no time zone is stored. There is no target: the figure is stated and nothing else.

create table public.water_days (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  ml int not null check (ml between 0 and 20000),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.water_days enable row level security;

create policy "own water days" on public.water_days
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.water_days from anon;
