-- Life garden, Phase 1 schema.
-- Every table carries user_id and has RLS: a user can only ever see their own rows.
-- Composite foreign keys (x_id, user_id) stop a row pointing at another user's data.

create type public.area_key as enum ('body', 'money', 'people', 'travel', 'work', 'projects');
create type public.goal_type as enum ('habit', 'target', 'milestone', 'project');
create type public.goal_status as enum ('seed', 'growing', 'bloomed', 'composted');
-- health and calendar are reserved for later phases.
create type public.checkin_source as enum ('manual', 'health', 'calendar');
-- journal is reserved for a later phase.
create type public.entry_kind as enum ('dump', 'journal');

-- Areas: the six garden beds, seeded per user on sign-up.
create table public.area (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key public.area_key not null,
  name text not null,
  sort smallint not null,
  unique (user_id, key),
  unique (id, user_id)
);

-- Entries: raw brain-dump text and the AI's one-line summary.
create table public.entry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind public.entry_kind not null default 'dump',
  raw_text text not null check (char_length(raw_text) <= 8000),
  ai_summary text,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

-- Goals. Seeds are loose ideas: they may have no area or type yet.
create table public.goal (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  area_id uuid,
  entry_id uuid,
  type public.goal_type,
  title text not null check (char_length(title) between 1 and 200),
  metric text check (char_length(metric) <= 200),
  -- Optional everywhere: money amounts are never required.
  target_value numeric check (target_value is null or target_value > 0),
  unit text check (char_length(unit) <= 40),
  -- {"count": 3, "period": "week"}
  cadence jsonb check (
    cadence is null
    or (
      jsonb_typeof(cadence -> 'count') = 'number'
      and (cadence ->> 'count')::numeric > 0
      and cadence ->> 'period' = 'week'
    )
  ),
  status public.goal_status not null default 'growing',
  composted_at timestamptz,
  created_at timestamptz not null default now(),
  check (status = 'seed' or (area_id is not null and type is not null)),
  foreign key (area_id, user_id) references public.area (id, user_id) on delete cascade,
  foreign key (entry_id, user_id) references public.entry (id, user_id) on delete set null (entry_id),
  unique (id, user_id)
);

create index goal_user_status_idx on public.goal (user_id, status);

-- Check-ins. external_id is reserved for de-duplicating Health/Calendar imports.
create table public.checkin (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id uuid not null,
  date date not null,
  value numeric not null default 1,
  source public.checkin_source not null default 'manual',
  external_id text,
  created_at timestamptz not null default now(),
  foreign key (goal_id, user_id) references public.goal (id, user_id) on delete cascade,
  unique (goal_id, source, external_id)
);

create index checkin_goal_date_idx on public.checkin (goal_id, date);

-- Row level security ---------------------------------------------------------

alter table public.area enable row level security;
alter table public.entry enable row level security;
alter table public.goal enable row level security;
alter table public.checkin enable row level security;

-- Areas are fixed: users can read and rename their beds, not add or remove them.
create policy "own areas: read" on public.area
  for select to authenticated using (user_id = (select auth.uid()));
create policy "own areas: rename" on public.area
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own entries" on public.entry
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own goals" on public.goal
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own checkins" on public.checkin
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

revoke all on public.area, public.entry, public.goal, public.checkin from anon;

-- Seed the six beds for every new user ------------------------------------------

create function public.seed_areas_for_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.area (user_id, key, name, sort)
  values
    (new.id, 'body', 'Body', 1),
    (new.id, 'money', 'Money', 2),
    (new.id, 'people', 'People', 3),
    (new.id, 'travel', 'Travel', 4),
    (new.id, 'work', 'Work', 5),
    (new.id, 'projects', 'Projects', 6);
  return new;
end;
$$;

revoke execute on function public.seed_areas_for_user() from public, anon, authenticated;

create trigger on_auth_user_created_seed_areas
  after insert on auth.users
  for each row execute function public.seed_areas_for_user();

-- Save a confirmed brain dump in one transaction ----------------------------------
-- p_items: [{area, title, type, metric, target_value, unit, cadence, status}]
-- status is 'growing' for confirmed goals or 'seed' for loose ideas.
-- Runs as the caller, so RLS still applies to every insert.

create function public.save_brain_dump(p_raw_text text, p_summary text, p_items jsonb)
returns setof public.goal
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_entry_id uuid;
  v_item jsonb;
  v_area_id uuid;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 20 then
    raise exception 'p_items must be an array of at most 20 items';
  end if;

  insert into public.entry (raw_text, ai_summary)
  values (p_raw_text, p_summary)
  returning id into v_entry_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    if coalesce(v_item ->> 'status', 'growing') not in ('growing', 'seed') then
      raise exception 'brain dump items can only be growing goals or seeds';
    end if;

    v_area_id := null;
    if v_item ->> 'area' is not null then
      select a.id into v_area_id
      from public.area a
      where a.user_id = auth.uid() and a.key = (v_item ->> 'area')::public.area_key;
    end if;

    return query
    insert into public.goal (
      area_id, entry_id, type, title, metric, target_value, unit, cadence, status
    )
    values (
      v_area_id,
      v_entry_id,
      (v_item ->> 'type')::public.goal_type,
      v_item ->> 'title',
      v_item ->> 'metric',
      (v_item ->> 'target_value')::numeric,
      v_item ->> 'unit',
      case when jsonb_typeof(v_item -> 'cadence') = 'object' then v_item -> 'cadence' end,
      coalesce((v_item ->> 'status')::public.goal_status, 'growing')
    )
    returning *;
  end loop;
end;
$$;

revoke execute on function public.save_brain_dump(text, text, jsonb) from public, anon;
grant execute on function public.save_brain_dump(text, text, jsonb) to authenticated;
