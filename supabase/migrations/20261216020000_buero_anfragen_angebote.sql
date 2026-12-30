-- Büro-Modul (Feierabend-Garant): Kundenanfragen und Angebote.
-- KI-Ergebnisse sind Entwürfe; Freigaben prüft die Datenbank selbst.

create table public.anfragen (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  kunde_id uuid references public.kunden (id) on delete set null,
  eingang text not null default 'manuell' check (eingang in ('email', 'formular', 'telefon', 'manuell')),
  originaltext text not null check (char_length(originaltext) between 1 and 20000),
  kunde_name text not null default '',
  kontakt text not null default '',
  anliegen text not null default '',
  kategorie text not null default 'Sonstiges'
    check (kategorie in ('Angebot', 'Wartung', 'Störung', 'Reklamation', 'Termin', 'Rechnung', 'Sonstiges')),
  prioritaet text not null default 'Mittel' check (prioritaet in ('Hoch', 'Mittel', 'Niedrig')),
  zusammenfassung text not null default '',
  erkannte_daten jsonb not null default '[]'::jsonb,
  antwort_entwurf text not null default '',
  status text not null default 'offen'
    check (status in ('offen', 'entwurf', 'freigegeben', 'versendet', 'erledigt')),
  ai_run_id uuid,
  erstellt_von uuid default auth.uid() references auth.users (id) on delete set null,
  freigegeben_von uuid references auth.users (id) on delete set null,
  freigegeben_am timestamptz,
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);

create index anfragen_betrieb_idx on public.anfragen (betrieb_id, erstellt_am desc);

create table public.angebote (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  anfrage_id uuid references public.anfragen (id) on delete set null,
  kunde_id uuid references public.kunden (id) on delete set null,
  nummer text not null default '',
  kunde_name text not null default '',
  titel text not null default '',
  einleitung text not null default '',
  -- [{ "text": "...", "menge": 1, "einheit": "psch", "einzelpreis": 0 }]
  positionen jsonb not null default '[]'::jsonb,
  hinweise text not null default '',
  summe_netto numeric(12, 2) not null default 0 check (summe_netto >= 0),
  status public.freigabe_status not null default 'entwurf',
  ai_run_id uuid,
  erstellt_von uuid default auth.uid() references auth.users (id) on delete set null,
  freigegeben_von uuid references auth.users (id) on delete set null,
  freigegeben_am timestamptz,
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);

create index angebote_betrieb_idx on public.angebote (betrieb_id, erstellt_am desc);
create unique index angebote_nummer_idx on public.angebote (betrieb_id, nummer) where nummer <> '';

-- Betragsgrenze, bis zu der das Büro Angebote selbst freigeben darf (netto, EUR).
-- Je Betrieb überschreibbar über betriebe.ki_einstellungen.freigabegrenze_buero.
create or replace function public.freigabegrenze_buero(_betrieb uuid)
returns numeric
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((ki_einstellungen ->> 'freigabegrenze_buero')::numeric, 5000)
  from public.betriebe where id = _betrieb;
$$;

-- Summe aus Positionen berechnen, Nummer vergeben, Freigaberegeln prüfen.
create or replace function public.angebote_vor_speichern()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _jahr text := to_char(now(), 'YYYY');
  _n integer;
begin
  new.summe_netto := coalesce((
    select sum(
      greatest(coalesce((p ->> 'menge')::numeric, 0), 0)
      * greatest(coalesce((p ->> 'einzelpreis')::numeric, 0), 0)
    )
    from jsonb_array_elements(new.positionen) as p
  ), 0);
  new.geaendert_am := now();

  if tg_op = 'INSERT' and new.nummer = '' then
    select count(*) + 1 into _n from public.angebote
    where betrieb_id = new.betrieb_id and nummer like 'AN-' || _jahr || '-%';
    new.nummer := 'AN-' || _jahr || '-' || lpad(_n::text, 4, '0');
  end if;

  if new.status = 'freigegeben' and (tg_op = 'INSERT' or old.status is distinct from 'freigegeben') then
    if not (
      public.hat_rolle(new.betrieb_id, array['administrator', 'geschaeftsfuehrer']::public.app_rolle[])
      or (
        public.hat_rolle(new.betrieb_id, array['buero']::public.app_rolle[])
        and new.summe_netto <= public.freigabegrenze_buero(new.betrieb_id)
      )
    ) then
      raise exception 'Freigabe nicht erlaubt: Angebote über der Betragsgrenze gibt die Geschäftsführung frei.'
        using errcode = '42501';
    end if;
    new.freigegeben_von := auth.uid();
    new.freigegeben_am := now();
  elsif tg_op = 'UPDATE' and old.status = 'freigegeben' and new.status = 'freigegeben' then
    -- Ein freigegebenes Angebot wird nicht mehr still geändert.
    if new.positionen is distinct from old.positionen or new.einleitung is distinct from old.einleitung then
      raise exception 'Freigegebene Angebote können nicht geändert werden. Bitte zuerst zurück auf Entwurf setzen.'
        using errcode = '42501';
    end if;
  elsif new.status <> 'freigegeben' then
    new.freigegeben_von := null;
    new.freigegeben_am := null;
  end if;
  return new;
end;
$$;

create trigger angebote_vor_speichern
  before insert or update on public.angebote
  for each row execute function public.angebote_vor_speichern();

create or replace function public.anfragen_vor_speichern()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.geaendert_am := now();
  if new.status = 'freigegeben' and (tg_op = 'INSERT' or old.status is distinct from 'freigegeben') then
    new.freigegeben_von := auth.uid();
    new.freigegeben_am := now();
  end if;
  return new;
end;
$$;

create trigger anfragen_vor_speichern
  before insert or update on public.anfragen
  for each row execute function public.anfragen_vor_speichern();

alter table public.anfragen enable row level security;
alter table public.angebote enable row level security;

create policy anfragen_lesen on public.anfragen for select to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]));
create policy anfragen_pflegen on public.anfragen for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]));

create policy angebote_lesen on public.angebote for select to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]));
create policy angebote_pflegen on public.angebote for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]));

grant execute on function public.freigabegrenze_buero(uuid) to authenticated;
