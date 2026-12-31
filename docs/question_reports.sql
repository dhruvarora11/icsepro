-- G-01, the other way to get reports of wrong questions: a table in Supabase instead of a message on Instagram.
-- NOT RUN on the live database, and the site does not use it yet. Run it only if you choose this way; the site then needs a small change too.
-- A signed-in student can add a report: at most 10 in 24 hours, 500 letters for what is wrong. Nobody can read, change or delete reports through the site.
-- You read them in the Supabase dashboard (Table Editor), where the row rules do not apply to you.
-- Deleting an account deletes its reports. The privacy page must say that reports are stored before this is used.
-- To take it away again:  drop table public.question_reports; drop function public.report_question(text, text, text, text);
create table if not exists public.question_reports (
  id bigint generated always as identity primary key,
  by_user uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  question text not null check (char_length(question) between 1 and 40),
  paper text not null check (paper ~ '^1[A-Za-z][A-Za-z0-9]+$' and char_length(paper) between 12 and 600),
  begins text not null default '' check (char_length(begins) <= 200),
  wrong text not null default '' check (char_length(wrong) <= 500)
);
create index if not exists question_reports_by_user_at on public.question_reports (by_user, at desc);
alter table public.question_reports enable row level security;
-- no policy on purpose: with row rules on and no policy, nothing can be read or written directly
revoke all on public.question_reports from public, anon, authenticated;

-- Answers: ok, signin (not signed in), limit (10 in the last 24 hours), bad (a value is missing or too long).
create or replace function public.report_question(question text, paper text, begins text, wrong text) returns text
language plpgsql security definer set search_path to '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null then return 'signin'; end if;
  -- one at a time for each student, so two reports sent together cannot both slip under the limit
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if (select count(*) from public.question_reports r where r.by_user = me and r.at > now() - interval '24 hours') >= 10 then return 'limit'; end if;
  begin
    insert into public.question_reports (by_user, question, paper, begins, wrong)
    values (me, trim(question), trim(paper), left(coalesce(begins, ''), 200), trim(coalesce(wrong, '')));
  exception when check_violation or not_null_violation then return 'bad';
  end;
  return 'ok';
end $$;
revoke all on function public.report_question(text, text, text, text) from public, anon;
grant execute on function public.report_question(text, text, text, text) to authenticated;
