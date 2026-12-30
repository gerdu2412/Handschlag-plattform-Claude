-- Optionaler CalDAV-Kalender je Betrieb.
alter table public.postfaecher add column caldav_url text not null default '';

drop function public.postfach_info(uuid);
create function public.postfach_info(_betrieb uuid)
returns table (
  imap_host text, imap_port integer, smtp_host text, smtp_port integer,
  benutzer text, absender_name text, ordner text, aktiv boolean,
  passwort_gesetzt boolean, zuletzt_abgerufen timestamptz, letzter_fehler text,
  caldav_url text
)
language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero']::public.app_rolle[]) then
    raise exception 'Berechtigung fehlt';
  end if;
  return query select p.imap_host, p.imap_port, p.smtp_host, p.smtp_port,
    p.benutzer, p.absender_name, p.ordner, p.aktiv, p.passwort <> '',
    p.zuletzt_abgerufen, p.letzter_fehler, p.caldav_url
  from public.postfaecher p where p.betrieb_id = _betrieb;
end;
$$;

create or replace function public.postfach_kalender_speichern(_betrieb uuid, _caldav_url text)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if not public.hat_rolle(_betrieb, array['administrator','geschaeftsfuehrer','buero']::public.app_rolle[]) then
    raise exception 'Berechtigung fehlt';
  end if;
  update public.postfaecher set caldav_url = trim(coalesce(_caldav_url, '')),
    geaendert_am = now() where betrieb_id = _betrieb;
  if not found then raise exception 'Postfach zuerst speichern'; end if;
end;
$$;

revoke all on function public.postfach_info(uuid) from public, anon;
revoke all on function public.postfach_kalender_speichern(uuid,text) from public, anon;
grant execute on function public.postfach_info(uuid) to authenticated;
grant execute on function public.postfach_kalender_speichern(uuid,text) to authenticated;
