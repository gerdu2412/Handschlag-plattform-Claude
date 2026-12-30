-- Büro-Modul: Rechnungsentwürfe und Termine.
-- Rechnungen entstehen als Entwurf aus Angebot und Baustellenbericht. Freigabe
-- und Sperre nach Freigabe prüft die Datenbank, wie bei Angeboten.

create table public.rechnungen (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  angebot_id uuid references public.angebote (id) on delete set null,
  kunde_id uuid references public.kunden (id) on delete set null,
  -- Auftrag als Referenz, solange Aufträge noch nicht in der Datenbank liegen.
  auftrag_ref text not null default '',
  nummer text not null default '',
  kunde_name text not null default '',
  titel text not null default '',
  -- [{ "text": "...", "menge": 1, "einheit": "psch", "einzelpreis": 0 }]
  positionen jsonb not null default '[]'::jsonb,
  hinweise text not null default '',
  -- Offene Punkte aus der KI-Prüfung (z. B. Material ohne Nachweis).
  offene_punkte jsonb not null default '[]'::jsonb,
  summe_netto numeric(12, 2) not null default 0 check (summe_netto >= 0),
  status public.freigabe_status not null default 'entwurf',
  ai_run_id uuid,
  erstellt_von uuid default auth.uid() references auth.users (id) on delete set null,
  freigegeben_von uuid references auth.users (id) on delete set null,
  freigegeben_am timestamptz,
  exportiert_am timestamptz,
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);

create index rechnungen_betrieb_idx on public.rechnungen (betrieb_id, erstellt_am desc);
create unique index rechnungen_nummer_idx on public.rechnungen (betrieb_id, nummer) where nummer <> '';

create or replace function public.rechnungen_vor_speichern()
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
    select count(*) + 1 into _n from public.rechnungen
    where betrieb_id = new.betrieb_id and nummer like 'RE-' || _jahr || '-%';
    new.nummer := 'RE-' || _jahr || '-' || lpad(_n::text, 4, '0');
  end if;

  if new.status = 'freigegeben' and (tg_op = 'INSERT' or old.status is distinct from 'freigegeben') then
    if jsonb_array_length(new.offene_punkte) > 0 then
      raise exception 'Freigabe nicht erlaubt: Es gibt noch offene Punkte in der Rechnung.'
        using errcode = '42501';
    end if;
    if exists (
      select 1 from jsonb_array_elements(new.positionen) as p
      where coalesce((p ->> 'einzelpreis')::numeric, 0) <= 0
    ) then
      raise exception 'Freigabe nicht erlaubt: Jede Position braucht einen Preis.'
        using errcode = '42501';
    end if;
    if not (
      public.hat_rolle(new.betrieb_id, array['administrator', 'geschaeftsfuehrer']::public.app_rolle[])
      or (
        public.hat_rolle(new.betrieb_id, array['buero']::public.app_rolle[])
        and new.summe_netto <= public.freigabegrenze_buero(new.betrieb_id)
      )
    ) then
      raise exception 'Freigabe nicht erlaubt: Rechnungen über der Betragsgrenze gibt die Geschäftsführung frei.'
        using errcode = '42501';
    end if;
    new.freigegeben_von := auth.uid();
    new.freigegeben_am := now();
  elsif tg_op = 'UPDATE' and old.status = 'freigegeben' and new.status = 'freigegeben' then
    if new.positionen is distinct from old.positionen
      or new.kunde_name is distinct from old.kunde_name
      or new.titel is distinct from old.titel then
      raise exception 'Freigegebene Rechnungen können nicht geändert werden. Bitte zuerst zurück auf Entwurf setzen.'
        using errcode = '42501';
    end if;
  elsif new.status <> 'freigegeben' then
    new.freigegeben_von := null;
    new.freigegeben_am := null;
  end if;

  if (new.exportiert_am is not null and new.status <> 'freigegeben')
    or (tg_op = 'UPDATE' and old.exportiert_am is not null and new.exportiert_am is distinct from old.exportiert_am) then
    raise exception 'Freigegebene Rechnungen können nach dem Export nicht mehr geändert werden.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger rechnungen_vor_speichern
  before insert or update on public.rechnungen
  for each row execute function public.rechnungen_vor_speichern();

-- Exportierte Rechnungen dürfen nicht gelöscht werden.
create or replace function public.rechnungen_vor_loeschen()
returns trigger
language plpgsql
as $$
begin
  if old.exportiert_am is not null then
    raise exception 'Exportierte Rechnungen können nicht gelöscht werden.' using errcode = '42501';
  end if;
  return old;
end;
$$;

create trigger rechnungen_vor_loeschen
  before delete on public.rechnungen
  for each row execute function public.rechnungen_vor_loeschen();

create table public.termine (
  id uuid primary key default gen_random_uuid(),
  betrieb_id uuid not null references public.betriebe (id) on delete cascade,
  anfrage_id uuid references public.anfragen (id) on delete set null,
  kunde_id uuid references public.kunden (id) on delete set null,
  titel text not null check (char_length(titel) between 1 and 200),
  art text not null default 'Kunde' check (art in ('Baustelle', 'Kunde', 'Wartung', 'Notdienst', 'Intern')),
  beginn timestamptz not null,
  ende timestamptz not null,
  ort text not null default '',
  kunde_name text not null default '',
  zustaendig text not null default '',
  notiz text not null default '',
  -- vorschlag = KI-Entwurf, noch nicht mit Kunde/Monteur abgestimmt
  status text not null default 'geplant' check (status in ('vorschlag', 'geplant', 'bestaetigt', 'erledigt', 'abgesagt')),
  ai_run_id uuid,
  erstellt_von uuid default auth.uid() references auth.users (id) on delete set null,
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now(),
  check (ende > beginn)
);

create index termine_betrieb_idx on public.termine (betrieb_id, beginn);

create or replace function public.termine_vor_speichern()
returns trigger
language plpgsql
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

create trigger termine_vor_speichern
  before insert or update on public.termine
  for each row execute function public.termine_vor_speichern();

alter table public.rechnungen enable row level security;
alter table public.termine enable row level security;

-- Rechnungen: Leitung und Büro (keine Monteure, kein Vertrieb).
create policy rechnungen_lesen on public.rechnungen for select to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]));
create policy rechnungen_pflegen on public.rechnungen for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]));

-- Termine: alle Mitglieder sehen sie, planen dürfen Leitung, Büro, Bauleitung, Vertrieb.
create policy termine_lesen on public.termine for select to authenticated
  using (public.ist_mitglied(betrieb_id));
create policy termine_pflegen on public.termine for all to authenticated
  using (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]))
  with check (public.hat_rolle(betrieb_id, array['administrator','geschaeftsfuehrer','buero','bauleiter','verkauf']::public.app_rolle[]));
