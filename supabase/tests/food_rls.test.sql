-- Food module RLS and integrity tests. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(40);

insert into auth.users (id, email, aud, role)
values
  ('00000000-0000-0000-0000-00000000000a', 'a@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000b', 'b@test.local', 'authenticated', 'authenticated');

-- Act as user A.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select lives_ok(
  $$ insert into public.food_goals (kcal, protein_g, carbs_g, fat_g, effective_from)
     values (1900, 120, 200, 65, '2026-12-01') $$,
  'A can set goals'
);

-- A draft meal from a photo, with the AI's first guess as items.
select lives_ok(
  $$ insert into public.meals (id, eaten_at, meal_type, source, photo_paths, created_at, updated_at)
     values ('10000000-0000-0000-0000-000000000001', '2026-12-07T12:30:00Z', 'lunch', 'photo',
             array['00000000-0000-0000-0000-00000000000a/lunch.jpg'],
             '2026-12-07T12:31:00Z', '2026-12-07T12:31:00Z') $$,
  'A can create a draft meal'
);

select lives_ok(
  $$ insert into public.meal_items (meal_id, name, portion_desc, grams, kcal, protein_g, carbs_g, fat_g, confidence, item_source, position)
     values ('10000000-0000-0000-0000-000000000001', 'Chicken curry', 'one ladle', 250, 400, 30, 15, 22, 'medium', 'ai', 0) $$,
  'A can add items to their own meal'
);

select is((select status from public.meals where id = '10000000-0000-0000-0000-000000000001'), 'draft', 'a new meal is a draft');

-- Water: A writes a day.
select lives_ok(
  $$ insert into public.water_days (day, ml) values ('2026-12-07', 750) $$,
  'A can write a water day'
);
select throws_ok(
  $$ insert into public.water_days (day, ml) values ('2026-12-08', -1) $$,
  '23514', null, 'water cannot go below zero'
);

-- Confirm: items are replaced, meal fields updated, status flips.
select lives_ok(
  $$ select public.confirm_meal(
       '10000000-0000-0000-0000-000000000001',
       '2026-12-07T13:00:00Z',
       'lunch',
       'Lunch at the Thai place',
       '[
         {"name":"Tofu curry","portion_desc":"one ladle","grams":250,"kcal":350,"protein_g":18,"carbs_g":14,"fat_g":24,
          "confidence":"medium","item_source":"ai","barcode":null,
          "ai_original":{"name":"Chicken curry","portion_desc":"one ladle","grams":250,"kcal":400,"protein_g":30,"carbs_g":15,"fat_g":22,"confidence":"medium"},
          "position":0},
         {"name":"Jasmine rice","portion_desc":"a cupped-hands portion","grams":180,"kcal":230,"protein_g":4,"carbs_g":50,"fat_g":0.5,
          "confidence":"high","item_source":"ai","barcode":null,"ai_original":null,"position":1},
         {"name":"Cooking oil","portion_desc":"about a tablespoon","grams":12,"kcal":100,"protein_g":0,"carbs_g":0,"fat_g":11,
          "confidence":"low","item_source":"manual","barcode":null,"ai_original":null,"position":2}
       ]'::jsonb
     ) $$,
  'A can confirm their meal'
);

select is((select status from public.meals where id = '10000000-0000-0000-0000-000000000001'), 'confirmed', 'confirm_meal marks the meal confirmed');
select is((select note from public.meals where id = '10000000-0000-0000-0000-000000000001'), 'Lunch at the Thai place', 'confirm_meal updates the meal fields');
select is((select count(*)::int from public.meal_items where meal_id = '10000000-0000-0000-0000-000000000001'), 3, 'confirm_meal replaces the items');
select is(
  (select ai_original ->> 'name' from public.meal_items where meal_id = '10000000-0000-0000-0000-000000000001' and position = 0),
  'Chicken curry', 'the AI original is kept on the corrected item'
);
select ok(
  (select updated_at > created_at from public.meals where id = '10000000-0000-0000-0000-000000000001'),
  'updated_at moves on update'
);

select throws_ok(
  $$ select public.confirm_meal('10000000-0000-0000-0000-000000000001', now(), 'lunch', null, '[]'::jsonb) $$,
  'P0001', 'p_items must be an array of 1 to 50 items',
  'a meal cannot be confirmed with no items'
);

-- A second meal left as a draft: it must not count towards the day.
insert into public.meals (id, eaten_at, meal_type, source)
values ('10000000-0000-0000-0000-000000000002', '2026-12-07T18:00:00Z', 'dinner', 'text');
insert into public.meal_items (meal_id, name, kcal, protein_g, carbs_g, fat_g, item_source)
values ('10000000-0000-0000-0000-000000000002', 'Pizza', 900, 35, 100, 38, 'ai');

select lives_ok(
  $$ insert into public.saved_meals (name, items)
     values ('Usual porridge', '[{"name":"Porridge oats","grams":50,"kcal":190,"protein_g":6,"carbs_g":30,"fat_g":4,"item_source":"manual"}]') $$,
  'A can save a meal'
);

-- Daily summary: confirmed meals only, in the user's local day.
select is((select count(*)::int from public.daily_food_summary), 1, 'the summary has one day for A');
select is((select kcal from public.daily_food_summary where day = '2026-12-07'), 680::numeric, 'the summary sums confirmed items only (draft excluded)');
select is((select fat_g from public.daily_food_summary where day = '2026-12-07'), 35.5::numeric, 'the summary sums fat');
select is((select meal_count from public.daily_food_summary where day = '2026-12-07'), 1, 'the summary counts one confirmed meal');

-- Local day follows the meal's own eaten_tz, not the profile (13:00Z is already the
-- next day in Auckland). The profile zone is only used for the AI call cap.
select is((select eaten_tz from public.meals where id = '10000000-0000-0000-0000-000000000001'), 'Europe/London', 'eaten_tz defaults to Europe/London');
insert into public.food_profile (timezone) values ('Pacific/Auckland');
select is((select day from public.daily_food_summary), '2026-12-07'::date, 'the profile timezone does not move the summary day');
update public.meals set eaten_tz = 'Pacific/Auckland' where id = '10000000-0000-0000-0000-000000000001';
select is((select day from public.daily_food_summary), '2026-12-08'::date, 'the summary day is computed in the meal''s eaten_tz');

-- AI call cap: 60 allowed, the 61st refused.
select is(
  (select bool_and(allowed) from (select public.food_ai_call_allowed() as allowed from generate_series(1, 60)) s),
  true, 'the first 60 AI calls of the day are allowed'
);
select is(public.food_ai_call_allowed(), false, 'the 61st AI call is refused');
select is((select calls from public.food_ai_calls), 60, 'the refused call is not counted');
select throws_ok(
  $$ update public.food_ai_calls set calls = 0 $$,
  '42501', null, 'users cannot reset their own counter'
);

-- Storage: a user cannot write into another user's folder.
select throws_ok(
  $$ insert into storage.objects (bucket_id, name)
     values ('meal-photos', '00000000-0000-0000-0000-00000000000b/sneaky.jpg') $$,
  '42501', null, 'A cannot upload into B''s folder'
);

-- Act as user B.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

select is((select count(*)::int from public.meals), 0, 'B cannot see A''s meals');
select is((select count(*)::int from public.meal_items), 0, 'B cannot see A''s meal items');
select is((select count(*)::int from public.food_goals), 0, 'B cannot see A''s goals');
select is((select count(*)::int from public.saved_meals), 0, 'B cannot see A''s saved meals');
select is((select count(*)::int from public.daily_food_summary), 0, 'B cannot see A''s days');

-- B guesses A's meal id and tries to write to it.
update public.meals set note = 'hacked' where id = '10000000-0000-0000-0000-000000000001';
delete from public.meal_items where meal_id = '10000000-0000-0000-0000-000000000001';

select throws_ok(
  $$ select public.confirm_meal('10000000-0000-0000-0000-000000000001', now(), 'dinner', 'hacked',
       '[{"name":"x","kcal":1,"protein_g":0,"carbs_g":0,"fat_g":0,"item_source":"manual"}]'::jsonb) $$,
  'P0001', 'meal 10000000-0000-0000-0000-000000000001 not found for this user',
  'B cannot confirm A''s meal'
);

select throws_ok(
  $$ insert into public.meal_items (meal_id, name, item_source)
     values ('10000000-0000-0000-0000-000000000001', 'planted', 'manual') $$,
  '23503', null, 'B cannot attach items to A''s meal'
);

select throws_ok(
  $$ insert into public.meals (user_id, meal_type, source)
     values ('00000000-0000-0000-0000-00000000000a', 'snack', 'manual') $$,
  '42501', null, 'B cannot insert meals owned by A'
);

select is((select count(*)::int from public.water_days), 0, 'B cannot see A''s water');
select throws_ok(
  $$ insert into public.water_days (user_id, day, ml)
     values ('00000000-0000-0000-0000-00000000000a', '2026-12-09', 500) $$,
  '42501', null, 'B cannot write water owned by A'
);

-- Anonymous visitors see nothing.
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;
select throws_ok($$ select * from public.meals $$, '42501', null, 'anon has no access to meals');
select throws_ok($$ select * from public.water_days $$, '42501', null, 'anon has no access to water');

reset role;
select is(
  (select note from public.meals where id = '10000000-0000-0000-0000-000000000001'),
  'Lunch at the Thai place', 'B''s update did not touch A''s meal'
);
select is(
  (select count(*)::int from public.meal_items where meal_id = '10000000-0000-0000-0000-000000000001'),
  3, 'B''s delete did not touch A''s items'
);

select * from finish();
rollback;
