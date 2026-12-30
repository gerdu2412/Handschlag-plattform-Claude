-- Plattform-Fundament (Release 1): Betriebe, Rollen, Stammdaten, Ausführung,
-- KI-Protokoll, KPI-Ereignisse und Audit-Log. Jede fachliche Zeile gehört über
-- betrieb_id zu genau einem Betrieb; Row Level Security trennt die Betriebe.

create type public.app_rolle as enum (
  'administrator',
  'geschaeftsfuehrer',
  'buero',
  'bauleiter',
  'monteur',
  'verkauf'
);

create type public.freigabe_status as enum ('entwurf', 'geprueft', 'freigegeben', 'verworfen');

-- ---------------------------------------------------------------------------
-- Plattform
-- ---------------------------------------------------------------------------

create table public.betriebe (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 200),
  -- Welche Module der Betrieb gebucht hat: geselle, buero, booster
  module text[] not null default array['geselle']::text[],
  -- KI-Einstellungen je Betrieb (Anbieter, Modelle je Aufgabe, Kontingent)
  ki_einstellungen jsonb not null default '{}'::jsonb,
  erstellt_am timestamptz not null default now()
);

create table public.mitgliedschaften (
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rolle public.app_rolle not null default 'monteur',
  anzeigename text,
  erstellt_am timestamptz not null default now(),
  primary key (betrieb_id, user_id)
);

create index mitgliedschaften_user_idx on public.mitgliedschaften (user_id);

-- Hilfsfunktionen für RLS. security definer, damit die Policies auf
-- mitgliedschaften nicht rekursiv auf sich selbst prüfen.
create or replace function public.ist_mitglied(_betrieb uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.mitgliedschaften
    where betrieb_id = _betrieb and user_id = auth.uid()
  );
$$;

create or replace function public.hat_rolle(_betrieb uuid, _rollen public.app_rolle[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.mitgliedschaften
    where betrieb_id = _betrieb and user_id = auth.uid() and rolle = any (_rollen)
  );
$$;

-- Legt einen Betrieb an und macht den aufrufenden Nutzer zum Administrator.
create or replace function public.betrieb_anlegen(_name text, _anzeigename text default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  _id uuid;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet';
  end if;
  insert into public.betriebe (name) values (trim(_name)) returning id into _id;
  insert into public.mitgliedschaften (betrieb_id, user_id, rolle, anzeigename)
  values (_id, auth.uid(), 'administrator', nullif(trim(coalesce(_anzeigename, '')), ''));
  insert into public.audit_log (betrieb_id, user_id, aktion, objekt_typ, objekt_id)
  values (_id, auth.uid(), 'betrieb_angelegt', 'betrieb', _id::text);
  return _id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Stammdaten
-- ---------------------------------------------------------------------------

create table public.kunden (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  name text not null,
  typ text,
  ansprechpartner text,
  telefon text,
  email text,
  adresse text,
  erstellt_am timestamptz not null default now()
);

create index kunden_betrieb_idx on public.kunden (betrieb_id);

create table public.auftraege (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  kunde_id uuid references public.kunden (id) on delete set null,
  nummer text not null,
  titel text not null,
  adresse text,
  status text not null default 'Neu',
  geplant_am date,
  erstellt_am timestamptz not null default now(),
  unique (betrieb_id, nummer)
);

create index auftraege_betrieb_idx on public.auftraege (betrieb_id);

-- ---------------------------------------------------------------------------
-- Ausführung (Digitaler Geselle)
-- ---------------------------------------------------------------------------

create table public.sprachprotokolle (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  auftrag_id uuid references public.auftraege (id) on delete set null,
  -- Übergangsweise: Bezug auf die Beispielaufträge der App, bis Aufträge aus
  -- der Datenbank kommen.
  auftrag_ref text not null,
  auftrag_nr text not null,
  projekt_name text not null,
  erstellt_von uuid not null default auth.uid() references auth.users (id),
  erstellt_von_name text not null,
  aufgenommen_am timestamptz not null default now(),
  dauer_sek integer not null default 0 check (dauer_sek >= 0),
  standort jsonb,
  transkript text not null default '',
  daten jsonb not null default '{}'::jsonb,
  status public.freigabe_status not null default 'entwurf',
  ai_run_id uuid,
  erstellt_am timestamptz not null default now()
);

create index sprachprotokolle_betrieb_idx on public.sprachprotokolle (betrieb_id, aufgenommen_am desc);
create index sprachprotokolle_auftrag_idx on public.sprachprotokolle (betrieb_id, auftrag_ref);

create table public.fotos (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  auftrag_id uuid references public.auftraege (id) on delete set null,
  auftrag_ref text not null,
  auftrag_nr text not null,
  projekt_name text not null,
  erstellt_von uuid not null default auth.uid() references auth.users (id),
  erstellt_von_name text not null,
  aufgenommen_am timestamptz not null default now(),
  standort jsonb,
  notiz text not null default '',
  -- Pfad im Storage-Bucket "baustelle": <betrieb_id>/fotos/<id>.jpg
  speicherpfad text not null,
  erstellt_am timestamptz not null default now()
);

create index fotos_auftrag_idx on public.fotos (betrieb_id, auftrag_ref);

-- ---------------------------------------------------------------------------
-- KI-Protokoll, KPI und Audit
-- ---------------------------------------------------------------------------

create table public.ai_runs (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  aufgabe text not null,
  anbieter text not null,
  modell text not null,
  status text not null check (status in ('ok', 'fehler', 'ungueltig')),
  dauer_ms integer,
  eingabe_zeichen integer,
  tokens_ein integer,
  tokens_aus integer,
  fehler text,
  erstellt_am timestamptz not null default now()
);

create index ai_runs_betrieb_idx on public.ai_runs (betrieb_id, erstellt_am desc);

create table public.kpi_events (
  id bigint generated always as identity primary key,
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  ereignis text not null,
  modul text not null,
  objekt_id text,
  werte jsonb not null default '{}'::jsonb,
  erstellt_am timestamptz not null default now()
);

create index kpi_events_betrieb_idx on public.kpi_events (betrieb_id, ereignis, erstellt_am desc);

create table public.audit_log (
  id bigint generated always as identity primary key,
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  aktion text not null,
  objekt_typ text,
  objekt_id text,
  details jsonb not null default '{}'::jsonb,
  erstellt_am timestamptz not null default now()
);

create index audit_log_betrieb_idx on public.audit_log (betrieb_id, erstellt_am desc);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.betriebe enable row level security;
alter table public.mitgliedschaften enable row level security;
alter table public.kunden enable row level security;
alter table public.auftraege enable row level security;
alter table public.sprachprotokolle enable row level security;
alter table public.fotos enable row level security;
alter table public.ai_runs enable row level security;
alter table public.kpi_events enable row level security;
alter table public.audit_log enable row level security;

-- Betriebe: Mitglieder lesen, Administratoren ändern. Anlegen nur über betrieb_anlegen().
create policy betriebe_lesen on public.betriebe for select to authenticated
  using (public.ist_mitglied(id));
create policy betriebe_aendern on public.betriebe for update to authenticated
  using (public.hat_rolle(id, array['administrator']::public.app_rolle[]))
  with check (public.hat_rolle(id, array['administrator']::public.app_rolle[]));

-- Mitgliedschaften: eigene Zeile und Kollegen sehen; Administratoren verwalten.
create policy mitgliedschaften_lesen on public.mitgliedschaften for select to authenticated
  using (user_id = auth.uid() or public.ist_mitglied(betrieb_id));
create policy mitgliedschaften_verwalten on public.mitgliedschaften for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator']::public.app_rolle[]));

-- Stammdaten: alle Mitglieder lesen; Büro, Bauleitung, Leitung und Verkauf pflegen.
create policy kunden_lesen on public.kunden for select to authenticated
  using (public.ist_mitglied(betrieb_id));
create policy kunden_pflegen on public.kunden for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]));

create policy auftraege_lesen on public.auftraege for select to authenticated
  using (public.ist_mitglied(betrieb_id));
create policy auftraege_pflegen on public.auftraege for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]));

-- Sprachprotokolle und Fotos: Monteure sehen und ändern nur eigene Einträge,
-- Leitung, Büro und Bauleitung sehen alle Einträge des Betriebs und geben frei.
create policy sprachprotokolle_lesen on public.sprachprotokolle for select to authenticated
  using (
    public.ist_mitglied(betrieb_id)
    and (erstellt_von = auth.uid()
      or public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]))
  );
create policy sprachprotokolle_anlegen on public.sprachprotokolle for insert to authenticated
  with check (public.ist_mitglied(betrieb_id) and erstellt_von = auth.uid() and status = 'entwurf');
create policy sprachprotokolle_eigene_aendern on public.sprachprotokolle for update to authenticated
  using (erstellt_von = auth.uid() and status = 'entwurf')
  with check (erstellt_von = auth.uid() and status in ('entwurf', 'geprueft'));
create policy sprachprotokolle_freigeben on public.sprachprotokolle for update to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','bauleiter']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','bauleiter']::public.app_rolle[]));
create policy sprachprotokolle_loeschen on public.sprachprotokolle for delete to authenticated
  using (
    (erstellt_von = auth.uid() and status = 'entwurf')
    or public.hat_rolle(betrieb_id, array['administrator']::public.app_rolle[])
  );

create policy fotos_lesen on public.fotos for select to authenticated
  using (public.ist_mitglied(betrieb_id));
create policy fotos_anlegen on public.fotos for insert to authenticated
  with check (public.ist_mitglied(betrieb_id) and erstellt_von = auth.uid());
create policy fotos_loeschen on public.fotos for delete to authenticated
  using (
    erstellt_von = auth.uid()
    or public.hat_rolle(betrieb_id, array['administrator','bauleiter']::public.app_rolle[])
  );

-- KI-Protokoll, KPI und Audit schreibt nur der Server (Service-Rolle umgeht RLS).
-- Lesen dürfen Leitung und Administratoren.
create policy ai_runs_lesen on public.ai_runs for select to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer']::public.app_rolle[]));
create policy kpi_events_lesen on public.kpi_events for select to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer']::public.app_rolle[]));
create policy audit_log_lesen on public.audit_log for select to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator']::public.app_rolle[]));

grant execute on function public.betrieb_anlegen(text, text) to authenticated;
grant execute on function public.ist_mitglied(uuid) to authenticated;
grant execute on function public.hat_rolle(uuid, public.app_rolle[]) to authenticated;

-- ---------------------------------------------------------------------------
-- Storage: privater Bucket, Ordner je Betrieb (<betrieb_id>/...)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('baustelle', 'baustelle', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy baustelle_lesen on storage.objects for select to authenticated
  using (bucket_id = 'baustelle' and public.ist_mitglied(((storage.foldername(name))[1])::uuid));
create policy baustelle_hochladen on storage.objects for insert to authenticated
  with check (bucket_id = 'baustelle' and public.ist_mitglied(((storage.foldername(name))[1])::uuid));
create policy baustelle_loeschen on storage.objects for delete to authenticated
  using (bucket_id = 'baustelle' and owner = auth.uid());
