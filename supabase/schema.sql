-- Dehn-Challenge: komplett kopieren, im Supabase SQL-Editor einfügen, "Run" klicken.
-- Kann gefahrlos mehrmals ausgeführt werden.

create table if not exists public.sessions (
  id           uuid primary key default gen_random_uuid(),
  challenge_id uuid not null,
  person       text not null check (char_length(person) between 1 and 40),
  done_on      date not null,                 -- lokales Datum der Einheit
  source       text not null default 'routine' check (source in ('routine','manual')),
  duration_s   integer,
  client_id    uuid not null,                 -- zufällige Geräte-ID, für "eigene Einträge löschen"
  created_at   timestamptz not null default now()
);
create index if not exists sessions_challenge_done on public.sessions (challenge_id, done_on);
alter table public.sessions enable row level security;

-- Die Challenge-ID kommt aus dem Einladungslink und wird als Header mitgeschickt.
create or replace function public.req_challenge() returns uuid
language sql stable set search_path = '' as $$
  select nullif(current_setting('request.headers', true)::json->>'x-challenge-id','')::uuid
$$;

-- Neue Supabase-Projekte geben Tabellen nicht mehr automatisch frei.
grant usage on schema public to anon;
revoke all on public.sessions from anon;
grant select, insert, delete on public.sessions to anon;
grant execute on function public.req_challenge() to anon;

drop policy if exists "read own challenge" on public.sessions;
drop policy if exists "insert own challenge" on public.sessions;
drop policy if exists "delete own challenge" on public.sessions;

create policy "read own challenge" on public.sessions for select to anon
  using (challenge_id = public.req_challenge());
create policy "insert own challenge" on public.sessions for insert to anon
  with check (challenge_id = public.req_challenge());
create policy "delete own challenge" on public.sessions for delete to anon
  using (challenge_id = public.req_challenge());
