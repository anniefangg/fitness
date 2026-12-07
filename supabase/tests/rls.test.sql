-- RLS and integrity tests. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

-- Two users. The sign-up trigger should give each of them six beds.
insert into auth.users (id, email, aud, role)
values
  ('00000000-0000-0000-0000-00000000000a', 'a@test.local', 'authenticated', 'authenticated'),
  ('00000000-0000-0000-0000-00000000000b', 'b@test.local', 'authenticated', 'authenticated');

select is(
  (select count(*)::int from public.area where user_id = '00000000-0000-0000-0000-00000000000a'),
  6, 'new users get six beds'
);

-- Act as user A.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}', true);

select is(
  (select count(*)::int from public.save_brain_dump(
    'I want to spin 3 times a week and save £500 for Lisbon',
    'Spin habit and Lisbon savings',
    '[
      {"area":"body","title":"Spin 3x a week","type":"habit","metric":"spin classes","unit":"classes","cadence":{"count":3,"period":"week"}},
      {"area":"travel","title":"Save for Lisbon","type":"target","metric":"saved","target_value":500,"unit":"GBP"},
      {"title":"Maybe learn Portuguese","status":"seed"}
    ]'::jsonb
  )),
  3, 'save_brain_dump saves goals and seeds together'
);

select is((select count(*)::int from public.entry), 1, 'the dump is saved as one entry');
select is((select count(*)::int from public.goal where status = 'seed'), 1, 'loose ideas are seeds');

select throws_ok(
  $$ select * from public.save_brain_dump('x', null, '[{"area":"body","title":"t","type":"habit","status":"bloomed"}]') $$,
  'P0001', 'brain dump items can only be growing goals or seeds',
  'the RPC cannot create bloomed or composted goals'
);

select lives_ok(
  $$ insert into public.checkin (goal_id, date, value)
     select id, current_date, 100 from public.goal where title = 'Save for Lisbon' $$,
  'A can check in on their own goal'
);

select throws_ok(
  $$ insert into public.area (key, name, sort) values ('body', 'Extra', 9) $$,
  '42501', null, 'users cannot add beds'
);

-- Act as user B.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b","role":"authenticated"}', true);

select is((select count(*)::int from public.goal), 0, 'B cannot see A''s goals');
select is((select count(*)::int from public.checkin), 0, 'B cannot see A''s check-ins');
select is((select count(*)::int from public.entry), 0, 'B cannot see A''s brain dumps');
select is((select count(*)::int from public.area), 6, 'B sees only their own six beds');

-- B guesses A's goal id and tries to write to it.
reset role;
create temp table a_goal as select id from public.goal where title = 'Save for Lisbon';
grant select on a_goal to authenticated;
set local role authenticated;

select throws_ok(
  $$ insert into public.checkin (goal_id, date) select id, current_date from a_goal $$,
  '23503', null, 'B cannot check in on A''s goal'
);

update public.goal set title = 'hacked' where id = (select id from a_goal);
delete from public.goal where id = (select id from a_goal);

select throws_ok(
  $$ insert into public.goal (user_id, title, status)
     values ('00000000-0000-0000-0000-00000000000a', 'planted for A', 'seed') $$,
  '42501', null, 'B cannot insert rows owned by A'
);

-- Anonymous visitors see nothing.
select set_config('request.jwt.claims', '{"role":"anon"}', true);
set local role anon;
select throws_ok($$ select * from public.goal $$, '42501', null, 'anon has no access to goals');

reset role;
select is(
  (select title from public.goal where id = (select id from a_goal)),
  'Save for Lisbon', 'B''s update and delete did not touch A''s goal'
);

select throws_ok(
  $$ insert into public.goal (user_id, area_id, title, type)
     values ('00000000-0000-0000-0000-00000000000a',
             (select id from public.area where user_id = '00000000-0000-0000-0000-00000000000b' and key = 'body'),
             'cross-user area', 'habit') $$,
  '23503', null, 'a goal cannot point at another user''s bed'
);

select * from finish();
rollback;
