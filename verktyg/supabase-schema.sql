-- One in a million: grupp och topplista.
-- Kör hela filen en gång i Supabase: SQL Editor -> New query -> klistra in -> Run.
-- Ingen inloggning: spelet använder bara den publika nyckeln (sb_publishable_...).
-- Radnivåskydd (RLS) är påslaget: alla får läsa och lägga till, ingen får ändra eller ta bort.

create table if not exists grupper (
  kod        text primary key check (kod ~ '^[A-Z0-9]{6}$'),
  namn       text not null check (char_length(namn) between 1 and 40),
  skapad     timestamptz not null default now()
);

create table if not exists spelare (
  id         uuid primary key,
  namn       text not null check (char_length(namn) between 1 and 24),
  grupp_kod  text not null references grupper(kod),
  skapad     timestamptz not null default now(),
  unique (grupp_kod, namn)
);

create table if not exists resultat (
  id         bigint generated always as identity primary key,
  spelare_id uuid not null references spelare(id),
  grupp_kod  text not null references grupper(kod),
  datum      date not null,
  ljusar     int  not null check (ljusar between 0 and 7000),
  nivaer     jsonb not null default '[]'::jsonb,   -- nivå per fråga, t.ex. ["Gatlykta", null, "Pulsar", ...]
  klasser    jsonb not null default '[]'::jsonb,   -- svarsklass per fråga (för "gruppens svar" i genomgången)
  fragor     jsonb not null default '[]'::jsonb,   -- fråge-id i ordning
  skapad     timestamptz not null default now(),
  unique (spelare_id, datum)                       -- ett resultat per spelare och dag (Dagens resa)
);
create index if not exists resultat_grupp_datum on resultat (grupp_kod, datum);

-- Högst 6 spelare per grupp.
create or replace function max_sex_spelare() returns trigger language plpgsql as $$
begin
  if (select count(*) from spelare where grupp_kod = new.grupp_kod) >= 6 then
    raise exception 'Gruppen är full (6 spelare)';
  end if;
  return new;
end $$;
drop trigger if exists max_sex on spelare;
create trigger max_sex before insert on spelare for each row execute function max_sex_spelare();

alter table grupper  enable row level security;
alter table spelare  enable row level security;
alter table resultat enable row level security;

drop policy if exists las_grupper on grupper;
drop policy if exists ny_grupp on grupper;
drop policy if exists las_spelare on spelare;
drop policy if exists ny_spelare on spelare;
drop policy if exists las_resultat on resultat;
drop policy if exists nytt_resultat on resultat;
create policy las_grupper   on grupper  for select to anon using (true);
create policy ny_grupp      on grupper  for insert to anon with check (true);
create policy las_spelare   on spelare  for select to anon using (true);
create policy ny_spelare    on spelare  for insert to anon with check (true);
create policy las_resultat  on resultat for select to anon using (true);
create policy nytt_resultat on resultat for insert to anon
  with check (exists (select 1 from spelare s where s.id = spelare_id and s.grupp_kod = resultat.grupp_kod));

grant select, insert on grupper, spelare, resultat to anon;
