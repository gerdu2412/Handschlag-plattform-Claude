-- API keys are read only by the server service role; no authenticated client policy.
create table public.betrieb_ki_anbieter (
  betrieb_id uuid not null references public.betriebe(id) on delete cascade,
  anbieter text not null check (anbieter in ('openai','azure','anthropic','gemini','compatible')),
  api_key text,
  basis_url text not null default '',
  modell_text text not null default '',
  modell_transkription text not null default '',
  text_aktiv boolean not null default false,
  transkription_aktiv boolean not null default false,
  geaendert_am timestamptz not null default now(),
  primary key (betrieb_id, anbieter)
);

alter table public.betrieb_ki_anbieter enable row level security;
revoke all on table public.betrieb_ki_anbieter from anon, authenticated;
grant all on table public.betrieb_ki_anbieter to service_role;
