-- Kunden und Aufträge als gemeinsame Stammdaten aller Module.
-- Ergänzt die Tabellen aus 20261216010000 um die Felder, die Geselle, Büro
-- und Booster brauchen, und verknüpft Anfragen, Angebote, Rechnungen und
-- Termine mit Aufträgen.

alter table public.kunden
  add column notiz text not null default '',
  add column geaendert_am timestamptz not null default now();

alter table public.auftraege
  alter column nummer set default '',
  add column angebot_id uuid references public.angebote (id) on delete set null,
  add column beschreibung text not null default '',
  add column zeitfenster text not null default '',
  add column team text[] not null default '{}',
  -- [{ "name": "Kupferrohr 28 mm", "menge": "14 m" }]
  add column material jsonb not null default '[]'::jsonb,
  -- [{ "id": "t1", "text": "Dichtheitsprüfung", "erledigt": false }]
  add column aufgaben jsonb not null default '[]'::jsonb,
  add column geaendert_am timestamptz not null default now(),
  add constraint auftraege_status_check
    check (status in ('Neu', 'Geplant', 'Unterwegs', 'In Arbeit', 'Abgeschlossen', 'Abgerechnet'));

create index auftraege_kunde_idx on public.auftraege (kunde_id);
create index sprachprotokolle_auftrag_id_idx on public.sprachprotokolle (auftrag_id);
create index fotos_auftrag_id_idx on public.fotos (auftrag_id);

alter table public.rechnungen
  add column auftrag_id uuid references public.auftraege (id) on delete set null;
alter table public.termine
  add column auftrag_id uuid references public.auftraege (id) on delete set null;

-- Auftragsnummer A-JJJJ-NNNN vergeben, Änderungszeit pflegen.
create or replace function public.auftraege_vor_speichern()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  _jahr text := to_char(now(), 'YYYY');
  _n integer;
begin
  new.geaendert_am := now();
  if tg_op = 'INSERT' and coalesce(new.nummer, '') = '' then
    select count(*) + 1 into _n from public.auftraege
    where betrieb_id = new.betrieb_id and nummer like 'A-' || _jahr || '-%';
    new.nummer := 'A-' || _jahr || '-' || lpad(_n::text, 4, '0');
  end if;
  return new;
end;
$$;

create trigger auftraege_vor_speichern
  before insert or update on public.auftraege
  for each row execute function public.auftraege_vor_speichern();

create or replace function public.kunden_vor_speichern()
returns trigger
language plpgsql
as $$
begin
  new.geaendert_am := now();
  return new;
end;
$$;

create trigger kunden_vor_speichern
  before update on public.kunden
  for each row execute function public.kunden_vor_speichern();

-- Monteure dürfen Aufträge nicht bearbeiten, aber auf der Baustelle Aufgaben
-- abhaken und den Arbeitsstand melden. Dafür gibt es diese zwei Funktionen.
create or replace function public.auftrag_aufgabe_setzen(_auftrag uuid, _aufgabe text, _erledigt boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _betrieb uuid;
begin
  select betrieb_id into _betrieb from public.auftraege where id = _auftrag;
  if _betrieb is null or not public.ist_mitglied(_betrieb) then
    raise exception 'Auftrag nicht gefunden.' using errcode = '42501';
  end if;
  update public.auftraege
  set aufgaben = (
    select coalesce(jsonb_agg(
      case when a ->> 'id' = _aufgabe then jsonb_set(a, '{erledigt}', to_jsonb(_erledigt)) else a end
    ), '[]'::jsonb)
    from jsonb_array_elements(aufgaben) as a
  )
  where id = _auftrag;
end;
$$;

create or replace function public.auftrag_status_setzen(_auftrag uuid, _status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  _betrieb uuid;
begin
  select betrieb_id into _betrieb from public.auftraege where id = _auftrag;
  if _betrieb is null or not public.ist_mitglied(_betrieb) then
    raise exception 'Auftrag nicht gefunden.' using errcode = '42501';
  end if;
  -- Abrechnen und Zurücksetzen bleibt Büro und Leitung vorbehalten.
  if _status not in ('Unterwegs', 'In Arbeit', 'Abgeschlossen')
    and not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero','bauleiter']::public.app_rolle[]) then
    raise exception 'Diesen Status setzen Büro oder Bauleitung.' using errcode = '42501';
  end if;
  update public.auftraege set status = _status where id = _auftrag;
end;
$$;

-- Beispieldaten für einen neuen Betrieb (nur Administratoren, nur wenn noch
-- keine Kunden existieren). Damit lässt sich die Plattform sofort ausprobieren.
create or replace function public.beispieldaten_anlegen(_betrieb uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  _k1 uuid; _k2 uuid; _k3 uuid;
  _heute date := current_date;
begin
  if not public.hat_rolle(_betrieb, array['administrator']::public.app_rolle[]) then
    raise exception 'Nur Administratoren können Beispieldaten anlegen.' using errcode = '42501';
  end if;
  if exists (select 1 from public.kunden where betrieb_id = _betrieb) then
    return 0;
  end if;

  insert into public.kunden (betrieb_id, name, typ, ansprechpartner, telefon, email, adresse)
  values (_betrieb, 'Stadtwerke Lindau', 'Gewerbe · Anlagenbau', 'Frau Dr. Keller', '+49 8382 44120', 'technik@sw-lindau.example', 'Kraftwerkstr. 12, 88131 Lindau')
  returning id into _k1;
  insert into public.kunden (betrieb_id, name, typ, ansprechpartner, telefon, email, adresse)
  values (_betrieb, 'Familie Hoffmann', 'Privat · Sanitär', 'Herr Hoffmann', '+49 171 2234567', 'hoffmann@example.com', 'Ahornweg 5, 88131 Lindau')
  returning id into _k2;
  insert into public.kunden (betrieb_id, name, typ, ansprechpartner, telefon, email, adresse)
  values (_betrieb, 'Immobilien Vogt KG', 'Hausverwaltung · Elektro', 'Frau Sauer', '+49 8382 91100', 'sauer@vogt-kg.example', 'Bahnhofplatz 3, 88131 Lindau')
  returning id into _k3;

  insert into public.auftraege (betrieb_id, kunde_id, titel, adresse, status, geplant_am, zeitfenster, team, material, aufgaben)
  values
    (_betrieb, _k1, 'Heizzentrale Umbau – Pufferspeicher', 'Kraftwerkstr. 12, 88131 Lindau', 'In Arbeit', _heute, '07:30 – 16:00',
      '{"Marco Berger","Tim Rauch"}',
      '[{"name":"Pufferspeicher 800 l","menge":"1 Stk"},{"name":"Kupferrohr 28 mm","menge":"14 m"},{"name":"Pressfitting-Set","menge":"1 Set"}]',
      '[{"id":"t1","text":"Altspeicher demontieren","erledigt":true},{"id":"t2","text":"Pufferspeicher setzen","erledigt":true},{"id":"t3","text":"Anbindeleitungen pressen","erledigt":false},{"id":"t4","text":"Dichtheitsprüfung","erledigt":false}]'),
    (_betrieb, _k2, 'Störung Warmwasser – Therme prüfen', 'Ahornweg 5, 88131 Lindau', 'Geplant', _heute, '16:30 – 17:30',
      '{"Marco Berger"}', '[]',
      '[{"id":"t1","text":"Fehlerspeicher auslesen","erledigt":false},{"id":"t2","text":"Sichtprüfung Anlage","erledigt":false}]'),
    (_betrieb, _k3, 'E-Ladepunkte Tiefgarage (6 Stk)', 'Bahnhofplatz 3, 88131 Lindau', 'Geplant', _heute + 2, '08:00 – 17:00',
      '{"Tim Rauch","Sven Kilic"}',
      '[{"name":"Wallbox 11 kW","menge":"6 Stk"},{"name":"NYM-J 5x6","menge":"120 m"}]',
      '[{"id":"t1","text":"Zählerplatz vorbereiten","erledigt":false}]'),
    (_betrieb, _k1, 'Wartung Lüftungsanlage Halle 2', 'Kraftwerkstr. 12, 88131 Lindau', 'Abgeschlossen', _heute - 5, '08:00 – 12:15',
      '{"Marco Berger"}', '[{"name":"Filtersatz F7","menge":"4 Stk"}]',
      '[{"id":"t1","text":"Filterwechsel","erledigt":true}]');
  return 3;
end;
$$;

grant execute on function public.auftrag_aufgabe_setzen(uuid, text, boolean) to authenticated;
grant execute on function public.auftrag_status_setzen(uuid, text) to authenticated;
grant execute on function public.beispieldaten_anlegen(uuid) to authenticated;
