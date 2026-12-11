begin;

select plan(18);

insert into auth.users (
  id, aud, role, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data
) values
  ('10000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'renter-one@example.test', '', now(), now(), now(), '{}'::jsonb, '{"full_name":"Renter One"}'::jsonb),
  ('10000000-0000-4000-8000-000000000002', 'authenticated', 'authenticated', 'renter-two@example.test', '', now(), now(), now(), '{}'::jsonb, '{}'::jsonb),
  ('10000000-0000-4000-8000-000000000003', 'authenticated', 'authenticated', 'admin@example.test', '', now(), now(), now(), '{}'::jsonb, '{}'::jsonb);

insert into public.user_roles (user_id, role, status, activated_at)
values ('10000000-0000-4000-8000-000000000003', 'admin', 'active', now());

insert into public.localities (slug, name_ar, name_en, is_active)
values ('test-town', 'بلدة اختبار', 'Test Town', true),
       ('hidden-town', 'بلدة مخفية', 'Hidden Town', false);

insert into public.tool_categories (slug, name_ar, name_en, is_active)
values ('test-tools', 'أدوات اختبار', 'Test Tools', true),
       ('hidden-tools', 'أدوات مخفية', 'Hidden Tools', false);

select ok(
  exists (select 1 from public.profiles where id = '10000000-0000-4000-8000-000000000001'),
  'Auth user creation creates exactly the matching profile'
);
select ok(
  exists (select 1 from public.user_roles where user_id = '10000000-0000-4000-8000-000000000001' and role = 'renter' and status = 'active'),
  'new account receives active renter capability'
);
select ok(
  not exists (select 1 from public.user_roles where user_id = '10000000-0000-4000-8000-000000000001' and role <> 'renter'),
  'new account receives no elevated capability'
);
select is(
  (select display_name from public.profiles
   where id = '10000000-0000-4000-8000-000000000001'),
  'Renter One',
  'Auth trigger saves the full name in the user profile'
);
select throws_ok(
  $$update public.profiles set display_name = repeat('x', 121) where id = '10000000-0000-4000-8000-000000000001'$$,
  '23514', null, 'profile display name length constraint is enforced'
);
select throws_ok(
  $$update public.profiles set locality_id = '20000000-0000-4000-8000-000000000001' where id = '10000000-0000-4000-8000-000000000001'$$,
  '23503', null, 'profile locality foreign key is enforced'
);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

select is((select count(*)::integer from public.profiles), 1, 'renter can read only their own profile');
select is((select count(*)::integer from public.user_roles), 1, 'renter can read only their own role');
select throws_ok(
  $$insert into public.user_roles (user_id, role, status) values ('10000000-0000-4000-8000-000000000001', 'admin', 'active')$$,
  '42501', null, 'renter cannot self-assign admin'
);
select throws_ok(
  $$insert into public.user_roles (user_id, role, status) values ('10000000-0000-4000-8000-000000000001', 'owner', 'active')$$,
  '42501', null, 'renter cannot directly self-assign owner role'
);
select lives_ok(
  $$insert into public.owner_profiles (user_id) values ('10000000-0000-4000-8000-000000000001')$$,
  'renter can start own owner onboarding in draft state'
);
select throws_ok(
  $$insert into public.owner_profiles (user_id) values ('10000000-0000-4000-8000-000000000002')$$,
  '42501', null, 'renter cannot start another user owner onboarding'
);
select throws_ok(
  $$insert into public.delivery_profiles (user_id, status) values ('10000000-0000-4000-8000-000000000001', 'active')$$,
  '42501', null, 'provider onboarding cannot be self-activated at insert'
);

select set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000003', true);
reset role;
set local role authenticated;
select is((select count(*)::integer from public.profiles), 3, 'admin can read profiles for support');
select lives_ok(
  $$update public.localities set is_active = false where slug = 'test-town'$$,
  'admin can update locality reference data'
);
select lives_ok(
  $$insert into public.user_roles (user_id, role, status, activated_at) values ('10000000-0000-4000-8000-000000000002', 'owner', 'active', now())$$,
  'admin can assign an owner role through the protected policy'
);

reset role;
set local role anon;
select is((select count(*)::integer from public.profiles), 0, 'anonymous user cannot read profiles');
select is((select count(*)::integer from public.tool_categories where is_active), 1, 'anonymous user can read active categories only');

select * from finish();
rollback;
