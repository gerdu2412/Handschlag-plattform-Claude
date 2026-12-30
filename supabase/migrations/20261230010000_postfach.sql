-- IMAP/SMTP-Postfach für Büro-Anfragen. Zugangsdaten sind ausschließlich
-- über rollenbeschränkte SECURITY DEFINER-RPCs erreichbar.

alter table public.anfragen
  add column mail_id text,
  add column mail_absender text,
  add column mail_betreff text,
  add column versendet_am timestamptz;

create unique index anfragen_mail_id_idx
  on public.anfragen (betrieb_id, mail_id)
  where mail_id is not null;

create table public.postfaecher (
  betrieb_id uuid primary key references public.betriebe (id) on delete cascade,
  imap_host text not null,
  imap_port integer not null default 993 check (imap_port between 1 and 65535),
  smtp_host text not null default '',
  smtp_port integer not null default 465 check (smtp_port between 1 and 65535),
  benutzer text not null,
  passwort text not null,
  absender_name text not null default '',
  ordner text not null default 'INBOX',
  aktiv boolean not null default true,
  uid_validity bigint not null default 0,
  letzte_uid bigint not null default 0,
  zuletzt_abgerufen timestamptz,
  letzter_fehler text,
  erstellt_am timestamptz not null default now(),
  geaendert_am timestamptz not null default now()
);

alter table public.postfaecher enable row level security;
revoke all on public.postfaecher from anon, authenticated;
grant select, insert, update, delete on public.postfaecher to service_role;

create or replace function public.postfach_info(_betrieb uuid)
returns table (
  imap_host text, imap_port integer, smtp_host text, smtp_port integer,
  benutzer text, absender_name text, ordner text, aktiv boolean,
  passwort_gesetzt boolean, zuletzt_abgerufen timestamptz, letzter_fehler text
)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero']::public.app_rolle[]) then
    raise exception 'Berechtigung fehlt';
  end if;
  return query select p.imap_host, p.imap_port, p.smtp_host, p.smtp_port,
    p.benutzer, p.absender_name, p.ordner, p.aktiv, p.passwort <> '',
    p.zuletzt_abgerufen, p.letzter_fehler
  from public.postfaecher p where p.betrieb_id = _betrieb;
end;
$$;

create or replace function public.postfach_zugang(_betrieb uuid)
returns table (
  imap_host text, imap_port integer, smtp_host text, smtp_port integer,
  benutzer text, passwort text, absender_name text, ordner text, aktiv boolean,
  uid_validity bigint, letzte_uid bigint, caldav_url text
)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero']::public.app_rolle[]) then
    raise exception 'Berechtigung fehlt';
  end if;
  return query select p.imap_host, p.imap_port, p.smtp_host, p.smtp_port,
    p.benutzer, p.passwort, p.absender_name, p.ordner, p.aktiv,
    p.uid_validity, p.letzte_uid, p.caldav_url
  from public.postfaecher p where p.betrieb_id = _betrieb;
end;
$$;

create or replace function public.postfach_speichern(
  _betrieb uuid, _imap_host text, _imap_port integer, _smtp_host text,
  _smtp_port integer, _benutzer text, _passwort text, _absender_name text,
  _ordner text, _aktiv boolean
)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero']::public.app_rolle[]) then
    raise exception 'Berechtigung fehlt';
  end if;
  if nullif(trim(_imap_host), '') is null or nullif(trim(_benutzer), '') is null then
    raise exception 'IMAP-Server und Benutzer sind erforderlich';
  end if;
  insert into public.postfaecher (
    betrieb_id, imap_host, imap_port, smtp_host, smtp_port, benutzer,
    passwort, absender_name, ordner, aktiv
  ) values (
    _betrieb, trim(_imap_host), _imap_port, trim(coalesce(_smtp_host, '')),
    _smtp_port, trim(_benutzer), coalesce(_passwort, ''),
    trim(coalesce(_absender_name, '')), coalesce(nullif(trim(_ordner), ''), 'INBOX'), _aktiv
  ) on conflict (betrieb_id) do update set
    imap_host = excluded.imap_host, imap_port = excluded.imap_port,
    smtp_host = excluded.smtp_host, smtp_port = excluded.smtp_port,
    benutzer = excluded.benutzer,
    passwort = case when excluded.passwort = '' then postfaecher.passwort else excluded.passwort end,
    absender_name = excluded.absender_name, ordner = excluded.ordner,
    aktiv = excluded.aktiv, geaendert_am = now();
end;
$$;

create or replace function public.postfach_stand_setzen(
  _betrieb uuid, _uid_validity bigint, _letzte_uid bigint, _fehler text
)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero']::public.app_rolle[]) then
    raise exception 'Berechtigung fehlt';
  end if;
  update public.postfaecher set uid_validity = _uid_validity,
    letzte_uid = _letzte_uid, letzter_fehler = _fehler,
    zuletzt_abgerufen = case when _fehler is null then now() else zuletzt_abgerufen end,
    geaendert_am = now()
  where betrieb_id = _betrieb;
end;
$$;

revoke all on function public.postfach_info(uuid) from public, anon;
revoke all on function public.postfach_zugang(uuid) from public, anon;
revoke all on function public.postfach_speichern(uuid,text,integer,text,integer,text,text,text,text,boolean) from public, anon;
revoke all on function public.postfach_stand_setzen(uuid,bigint,bigint,text) from public, anon;
grant execute on function public.postfach_info(uuid) to authenticated;
grant execute on function public.postfach_zugang(uuid) to authenticated;
grant execute on function public.postfach_speichern(uuid,text,integer,text,integer,text,text,text,text,boolean) to authenticated;
grant execute on function public.postfach_stand_setzen(uuid,bigint,bigint,text) to authenticated;
