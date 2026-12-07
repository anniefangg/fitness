-- Food log module, Phase 1 schema.
-- Same rules as the garden: every table carries user_id (default auth.uid()), RLS on
-- every table, and a composite FK (meal_id, user_id) so an item can never point at
-- another user's meal. Mirrors src/features/food/domain/types.ts.

-- Profile: one row per user, so "today" is computed in the user's local time. -------------

create table public.food_profile (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  timezone text not null default 'Europe/London',
  created_at timestamptz not null default now()
);

-- Goals: daily macro targets, effective from a date. The newest row on or before a day wins.

create table public.food_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kcal int not null check (kcal > 0),
  protein_g int not null check (protein_g >= 0),
  carbs_g int not null check (carbs_g >= 0),
  fat_g int not null check (fat_g >= 0),
  effective_from date not null default current_date,
  created_at timestamptz not null default now(),
  unique (user_id, effective_from),
  unique (id, user_id)
);

-- Meals. A meal is a draft until the user confirms it; only confirmed meals count.

create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  eaten_at timestamptz not null default now(),
  -- The IANA zone the meal was eaten in. Its local day is derived from this, not from
  -- the device or the profile, so a meal keeps its day when the user travels.
  eaten_tz text not null default 'Europe/London' check (char_length(eaten_tz) between 1 and 64),
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  source text not null check (source in ('photo', 'text', 'barcode', 'manual', 'relog')),
  status text not null default 'draft' check (status in ('draft', 'confirmed')),
  -- Storage object paths in the meal-photos bucket, each under "<user_id>/".
  photo_paths text[] not null default '{}',
  note text check (char_length(note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index meals_user_eaten_at_idx on public.meals (user_id, eaten_at desc);

-- Meal items: one row per food, with the AI's untouched estimate kept in ai_original.

create table public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 200),
  portion_desc text check (char_length(portion_desc) <= 200),
  grams numeric check (grams is null or grams >= 0),
  kcal numeric not null default 0 check (kcal >= 0),
  protein_g numeric not null default 0 check (protein_g >= 0),
  carbs_g numeric not null default 0 check (carbs_g >= 0),
  fat_g numeric not null default 0 check (fat_g >= 0),
  confidence text check (confidence is null or confidence in ('low', 'medium', 'high')),
  item_source text not null check (item_source in ('ai', 'barcode', 'manual')),
  barcode text check (char_length(barcode) <= 64),
  ai_original jsonb check (ai_original is null or jsonb_typeof(ai_original) = 'object'),
  position int not null default 0,
  foreign key (meal_id, user_id) references public.meals (id, user_id) on delete cascade
);

create index meal_items_meal_idx on public.meal_items (meal_id, position);

-- Saved meals: a named list of items to re-log in one tap. items is the client's shape.

create table public.saved_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  items jsonb not null default '[]' check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now()
);

-- AI call counter: one row per user per local day, for the daily cap.

create table public.food_ai_calls (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  calls int not null default 0 check (calls >= 0),
  primary key (user_id, day)
);

-- updated_at ------------------------------------------------------------------------

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

create trigger meals_set_updated_at
  before update on public.meals
  for each row execute function public.set_updated_at();

-- Row level security ---------------------------------------------------------------

alter table public.food_profile enable row level security;
alter table public.food_goals enable row level security;
alter table public.meals enable row level security;
alter table public.meal_items enable row level security;
alter table public.saved_meals enable row level security;
alter table public.food_ai_calls enable row level security;

create policy "own food profile" on public.food_profile
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own food goals" on public.food_goals
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own meals" on public.meals
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own meal items" on public.meal_items
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "own saved meals" on public.saved_meals
  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- The counter is read-only for users; food_ai_call_allowed() writes it.
create policy "own ai calls: read" on public.food_ai_calls
  for select to authenticated using (user_id = (select auth.uid()));

revoke all on
  public.food_profile, public.food_goals, public.meals, public.meal_items,
  public.saved_meals, public.food_ai_calls
from anon;
revoke insert, update, delete on public.food_ai_calls from authenticated;

-- Daily summary ---------------------------------------------------------------------
-- One row per user per local day with at least one confirmed meal. The day is the
-- meal's own local day (eaten_at in eaten_tz), matching what the app shows. Runs as the
-- caller (security_invoker), so RLS on meals and meal_items applies and each user sees
-- only their own days. Life garden reads this later to grow the Body bed.

create view public.daily_food_summary
with (security_invoker = true)
as
select
  m.user_id,
  (m.eaten_at at time zone m.eaten_tz)::date as day,
  coalesce(sum(i.kcal), 0) as kcal,
  coalesce(sum(i.protein_g), 0) as protein_g,
  coalesce(sum(i.carbs_g), 0) as carbs_g,
  coalesce(sum(i.fat_g), 0) as fat_g,
  count(distinct m.id)::int as meal_count
from public.meals m
left join public.meal_items i on i.meal_id = m.id
where m.status = 'confirmed'
group by 1, 2;

revoke all on public.daily_food_summary from anon;
grant select on public.daily_food_summary to authenticated;

-- Meal photos bucket ------------------------------------------------------------------
-- Private. Objects live at "<user_id>/<file>", and a user can only touch their own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('meal-photos', 'meal-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "meal photos: read own folder" on storage.objects
  for select to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "meal photos: upload to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "meal photos: update own folder" on storage.objects
  for update to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "meal photos: delete own folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'meal-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Confirm a meal in one transaction ------------------------------------------------------
-- Replaces the meal's items with p_items, updates the meal and marks it confirmed.
-- p_items: [{name, portion_desc, grams, kcal, protein_g, carbs_g, fat_g, confidence,
--            item_source, barcode, ai_original, position}]
-- Runs as the caller, so RLS applies: a meal that is not the caller's reads as 0 rows.

create function public.confirm_meal(
  p_meal_id uuid,
  p_eaten_at timestamptz,
  p_meal_type text,
  p_note text,
  p_items jsonb
)
returns public.meals
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_meal public.meals;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'p_items must be an array of 1 to 50 items';
  end if;

  update public.meals
  set eaten_at = p_eaten_at,
      meal_type = p_meal_type,
      note = p_note,
      status = 'confirmed'
  where id = p_meal_id
  returning * into v_meal;

  if not found then
    raise exception 'meal % not found for this user', p_meal_id;
  end if;

  delete from public.meal_items where meal_id = p_meal_id;

  insert into public.meal_items (
    meal_id, name, portion_desc, grams, kcal, protein_g, carbs_g, fat_g,
    confidence, item_source, barcode, ai_original, position
  )
  select
    p_meal_id,
    item ->> 'name',
    item ->> 'portion_desc',
    (item ->> 'grams')::numeric,
    coalesce((item ->> 'kcal')::numeric, 0),
    coalesce((item ->> 'protein_g')::numeric, 0),
    coalesce((item ->> 'carbs_g')::numeric, 0),
    coalesce((item ->> 'fat_g')::numeric, 0),
    item ->> 'confidence',
    coalesce(item ->> 'item_source', 'manual'),
    item ->> 'barcode',
    case when jsonb_typeof(item -> 'ai_original') = 'object' then item -> 'ai_original' end,
    coalesce((item ->> 'position')::int, (ord - 1)::int)
  from jsonb_array_elements(p_items) with ordinality as t (item, ord);

  return v_meal;
end;
$$;

revoke execute on function public.confirm_meal(uuid, timestamptz, text, text, jsonb) from public, anon;
grant execute on function public.confirm_meal(uuid, timestamptz, text, text, jsonb) to authenticated;

-- Daily AI call cap ---------------------------------------------------------------------
-- Counts one call for the signed-in user on their local day and returns false once the
-- cap is reached (the call is then not counted). Security definer so the counter table
-- stays read-only for users.

create function public.food_ai_call_allowed(p_cap int default 60)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_day date;
begin
  if v_uid is null then
    raise exception 'not signed in';
  end if;

  select (now() at time zone coalesce(
    (select p.timezone from public.food_profile p where p.user_id = v_uid), 'Europe/London'
  ))::date into v_day;

  insert into public.food_ai_calls as c (user_id, day, calls)
  values (v_uid, v_day, 1)
  on conflict (user_id, day) do update
    set calls = c.calls + 1
    where c.calls < p_cap;

  return found;
end;
$$;

revoke execute on function public.food_ai_call_allowed(int) from public, anon;
grant execute on function public.food_ai_call_allowed(int) to authenticated;
