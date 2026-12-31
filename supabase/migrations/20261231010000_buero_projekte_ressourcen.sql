-- Projektueberblick und Stammdaten fuer den erweiterten Buero-Arbeitsbereich.
create table public.projekte (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe(id) on delete cascade,
  kunde_id uuid references public.kunden(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 200),
  beschreibung text not null default '',
  status text not null default 'offen' check (status in ('offen','geplant','laufend','abgeschlossen','archiviert')),
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);
create index projekte_betrieb_idx on public.projekte(betrieb_id, erstellt_am desc);

alter table public.anfragen add column projekt_id uuid references public.projekte(id) on delete set null;
alter table public.angebote add column projekt_id uuid references public.projekte(id) on delete set null;
alter table public.auftraege add column projekt_id uuid references public.projekte(id) on delete set null;
alter table public.rechnungen add column projekt_id uuid references public.projekte(id) on delete set null;
alter table public.termine add column projekt_id uuid references public.projekte(id) on delete set null;
create index anfragen_projekt_idx on public.anfragen(projekt_id);
create index angebote_projekt_idx on public.angebote(projekt_id);
create index auftraege_projekt_idx on public.auftraege(projekt_id);
create index rechnungen_projekt_idx on public.rechnungen(projekt_id);
create index termine_projekt_idx on public.termine(projekt_id, beginn);

create table public.lieferscheine (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe(id) on delete cascade,
  projekt_id uuid references public.projekte(id) on delete set null,
  auftrag_id uuid references public.auftraege(id) on delete set null,
  kunde_id uuid references public.kunden(id) on delete set null,
  nummer text not null default '',
  kunde_name text not null default '',
  titel text not null default '',
  positionen jsonb not null default '[]'::jsonb,
  notiz text not null default '',
  geliefert_am date not null default current_date,
  status text not null default 'entwurf' check(status in ('entwurf','bereit','geliefert','abgenommen')),
  erstellt_am timestamptz not null default now()
);

create table public.materialbestand (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe(id) on delete cascade,
  name text not null check(char_length(trim(name)) between 1 and 200),
  einheit text not null default 'Stk.',
  bestand numeric(12,2) not null default 0 check(bestand >= 0),
  mindestbestand numeric(12,2) not null default 0 check(mindestbestand >= 0),
  lagerort text not null default '',
  aktualisiert_am timestamptz not null default now()
);

create table public.buero_mitarbeiter (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe(id) on delete cascade,
  name text not null check(char_length(trim(name)) between 1 and 200),
  email text not null default '',
  telefon text not null default '',
  rolle text not null default 'Monteur',
  aktiv boolean not null default true,
  erstellt_am timestamptz not null default now()
);

create table public.fahrzeuge (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe(id) on delete cascade,
  kennzeichen text not null,
  bezeichnung text not null,
  typ text not null default 'Transporter',
  kilometerstand integer not null default 0 check(kilometerstand >= 0),
  pruefung_am date,
  status text not null default 'verfuegbar' check(status in ('verfuegbar','unterwegs','wartung','ausser_betrieb')),
  erstellt_am timestamptz not null default now(),
  unique(betrieb_id, kennzeichen)
);
alter table public.termine add column fahrzeug_id uuid references public.fahrzeuge(id) on delete set null;

do $$
declare t text;
begin
  foreach t in array array['projekte','lieferscheine','materialbestand','buero_mitarbeiter','fahrzeuge'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.ist_mitglied(betrieb_id))', t || '_lesen', t);
    execute format('create policy %I on public.%I for all to authenticated using (public.hat_rolle(betrieb_id, array[''administrator'',''geschaeftsfuehrer'',''buero'',''bauleiter'']::public.app_rolle[])) with check (public.hat_rolle(betrieb_id, array[''administrator'',''geschaeftsfuehrer'',''buero'',''bauleiter'']::public.app_rolle[]))', t || '_pflegen', t);
  end loop;
end $$;

alter table public.anfragen enable row level security;
alter table public.angebote enable row level security;
alter table public.rechnungen enable row level security;
alter table public.termine enable row level security;
