-- Who can do what. Run with: npx supabase test db
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;
select plan(54);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'admin@example.com', '{"full_name":"Test Admin"}'),
  ('00000000-0000-0000-0000-00000000000b', 'leader@example.com', '{}'),
  ('00000000-0000-0000-0000-00000000000c', 'member@example.com', '{"full_name":"Test Member","role":"admin"}'),
  ('00000000-0000-0000-0000-00000000000d', 'other@example.com', '{}');

select is((select full_name from profiles where id::text like '%0a'), 'Test Admin', 'signing up creates a profile');
select is((select role::text from profiles where id::text like '%0c'), 'member', 'sign-up data cannot choose a role');

update profiles set role = 'admin' where id::text like '%0a';
update profiles set role = 'leader' where id::text like '%0b';

create function pg_temp.act_as(who text) returns void language plpgsql as $$
begin
  if who = 'visitor' then
    perform set_config('request.jwt.claims', '{"role":"anon"}', true);
    perform set_config('role', 'anon', true);
  else
    perform set_config('request.jwt.claims', format(
      '{"role":"authenticated","sub":"00000000-0000-0000-0000-00000000000%s"}',
      case who when 'admin' then 'a' when 'leader' then 'b' when 'member' then 'c' else 'd' end), true);
    perform set_config('role', 'authenticated', true);
  end if;
end $$;

-- Member
select pg_temp.act_as('member');
select lives_ok($$ insert into announcements (title) values ('From member') $$, 'member submits a post');
select throws_ok($$ insert into announcements (title, status) values ('Sneaky', 'published') $$, '42501', null, 'member cannot publish');
select throws_ok($$ insert into announcements (title, author_id) values ('Forged', '00000000-0000-0000-0000-00000000000a') $$, '42501', null, 'member cannot post as someone else');
select throws_ok($$ update announcements set status = 'published' $$, '42501', null, 'member cannot approve their own post');
select throws_ok($$ update profiles set role = 'admin' $$, '42501', null, 'member cannot change their role');
select throws_ok($$ select set_member_role('00000000-0000-0000-0000-00000000000c', 'admin') $$, '42501', null, 'member cannot call set_member_role');
select is((select count(*) from profiles), 1::bigint, 'member sees only their own profile');
select throws_ok($$ insert into announcement_media (announcement_id, kind, storage_path) select id, 'audio', 'x.opus' from announcements $$, '42501', null, 'member cannot attach media');
select throws_ok($$ insert into storage.objects (bucket_id, name) values ('announcement-media', 'x.opus') $$, '42501', null, 'member cannot upload files');
select lives_ok($$ insert into group_members (group_id) select id from groups where slug = 'men' $$, 'member joins a group');

-- Another member and a visitor cannot see the pending post
select pg_temp.act_as('other');
select is((select count(*) from announcements), 0::bigint, 'other members do not see pending posts');
select is((select count(*) from group_members), 0::bigint, 'other members do not see who joined');
delete from announcements;
select pg_temp.act_as('visitor');
select is((select count(*) from announcements), 0::bigint, 'visitors do not see pending posts');
select throws_ok($$ select * from profiles $$, '42501', null, 'visitors cannot read profiles');
select throws_ok($$ insert into announcements (title) values ('Spam') $$, '42501', null, 'visitors cannot post');

-- Leader
select pg_temp.act_as('leader');
select is((select count(*) from announcements where status = 'pending'), 1::bigint, 'leader sees the pending post, which survived the other member');
select lives_ok($$ insert into storage.objects (bucket_id, name) values ('announcement-media', 'x.opus') $$, 'leader uploads a file');
select lives_ok($$ insert into announcement_media (announcement_id, kind, storage_path) select id, 'audio', 'x.opus' from announcements $$, 'leader attaches media');
select throws_ok($$ select set_member_role('00000000-0000-0000-0000-00000000000c', 'leader') $$, '42501', null, 'leader cannot change roles');
select pg_temp.act_as('visitor');
select is((select count(*) from announcement_media), 0::bigint, 'media on a pending post is hidden');
select pg_temp.act_as('leader');
update announcements set status = 'published';

select pg_temp.act_as('visitor');
select is((select count(*) from announcements), 1::bigint, 'visitors see it once approved');
select is((select count(*) from announcement_media), 1::bigint, 'visitors see its media once approved');

-- Languages
select pg_temp.act_as('leader');
select lives_ok($$ update announcements set language = 'ht', translations = '{"en":{"title":"Hello","body":""}}' $$, 'leader adds a translation');
select throws_ok($$ update announcements set translations = '[]' $$, '23514', null, 'translations must be listed by language');
select pg_temp.act_as('visitor');
select is((select translations -> 'en' ->> 'title' from announcements), 'Hello', 'visitors can read translations');

-- Author after approval
select pg_temp.act_as('member');
update announcements set title = 'Changed after approval';
select is((select title from announcements), 'From member', 'member cannot edit after approval');

-- Admin
select pg_temp.act_as('admin');
select is((select count(*) from profiles), 4::bigint, 'admin sees every member');
select lives_ok($$ select set_member_role('00000000-0000-0000-0000-00000000000c', 'leader') $$, 'admin promotes a member');
select throws_ok($$ select set_member_role('00000000-0000-0000-0000-00000000000a', 'member') $$, '42501', null, 'admin cannot demote themselves');
delete from announcements;
select is((select count(*) from announcement_media), 0::bigint, 'deleting a post removes its media rows');

-- Calendar
select pg_temp.act_as('leader');
select lives_ok($$ insert into events (title, weekday, start_time) values ('Service', 0, '10:00') $$, 'leader adds a weekly event');
select lives_ok($$ insert into events (title, event_date, start_time, end_time) values ('Picnic', '2027-01-09', '12:00', '14:00') $$, 'leader adds a one-time event');
select throws_ok($$ insert into events (title, start_time) values ('No day', '10:00') $$, '23514', null, 'an event needs a day');
select throws_ok($$ insert into events (title, weekday, event_date, start_time) values ('Both', 0, '2027-01-09', '10:00') $$, '23514', null, 'an event is weekly or one-time, not both');
select throws_ok($$ insert into events (title, weekday, start_time, end_time) values ('Backwards', 0, '10:00', '09:00') $$, '23514', null, 'an event ends after it starts');
select pg_temp.act_as('other');
select throws_ok($$ insert into events (title, weekday, start_time) values ('Sneaky', 0, '10:00') $$, '42501', null, 'member cannot add events');
update events set title = 'Changed';
delete from events;
select pg_temp.act_as('visitor');
select is((select string_agg(title, ',' order by title) from events), 'Picnic,Service', 'visitors see the calendar, which members cannot change');
select throws_ok($$ insert into events (title, weekday, start_time) values ('Spam', 0, '10:00') $$, '42501', null, 'visitors cannot add events');
select throws_ok($$ delete from events $$, '42501', null, 'visitors cannot delete events');
select pg_temp.act_as('leader');
delete from events where title = 'Picnic';
select is((select count(*) from events), 1::bigint, 'leader deletes an event');

-- Sermons
select lives_ok($$ insert into sermons (youtube_id, title, preached_on) values ('aB3_-6789xY', 'Hope', '2026-12-27') $$, 'leader adds a sermon');
select throws_ok($$ insert into sermons (youtube_id, title, preached_on) values ('aB3_-6789xY', 'Again', '2026-12-27') $$, '23505', null, 'a video is added only once');
select throws_ok($$ insert into sermons (youtube_id, title, preached_on) values ('https://x.co', 'Link', '2026-12-27') $$, '23514', null, 'a sermon needs a YouTube video id');
select throws_ok($$ insert into sermons (title, preached_on) values ('Nothing', '2026-12-27') $$, '23514', null, 'a video needs a link');
select throws_ok($$ insert into sermons (youtube_id, link, title, preached_on) values ('ddddddddddd', 'https://vimeo.com/1', 'Both', '2026-12-27') $$, '23514', null, 'a video has one link, not two');
select throws_ok($$ insert into sermons (link, title, preached_on) values ('javascript:alert(1)', 'Trick', '2026-12-27') $$, '23514', null, 'a link has to be a web address');
select lives_ok($$ insert into sermons (link, title, preached_on) values ('https://www.facebook.com/reel/1', 'Hope', '2026-12-27') $$, 'leader adds a link from another site');
delete from sermons where link is not null;
select pg_temp.act_as('other');
select throws_ok($$ insert into sermons (youtube_id, title, preached_on) values ('bbbbbbbbbbb', 'Sneaky', '2026-12-27') $$, '42501', null, 'member cannot add sermons');
update sermons set title = 'Changed';
delete from sermons;
select pg_temp.act_as('visitor');
select is((select string_agg(title, ',') from sermons), 'Hope', 'visitors see sermons, which members cannot change');
select throws_ok($$ insert into sermons (youtube_id, title, preached_on) values ('ccccccccccc', 'Spam', '2026-12-27') $$, '42501', null, 'visitors cannot add sermons');
select throws_ok($$ delete from sermons $$, '42501', null, 'visitors cannot delete sermons');
select pg_temp.act_as('leader');
delete from sermons;
select is((select count(*) from sermons), 0::bigint, 'leader deletes a sermon');

select * from finish();
rollback;
