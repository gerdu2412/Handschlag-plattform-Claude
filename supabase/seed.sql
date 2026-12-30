-- Lokaler Entwicklungszugang. Wird nur von `supabase db reset` ausgeführt.
-- Dieser Nutzer und sein Betrieb gehören nicht in ein gehostetes Projekt.
begin;

insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  is_sso_user,
  is_anonymous
) values (
  '00000000-0000-0000-0000-000000000000',
  'd3a00000-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'dev@handschlag.local',
  extensions.crypt('HandschlagDev!2026', extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Entwicklungs-Dummy"}'::jsonb,
  now(),
  now(),
  false,
  false
)
on conflict (id) do nothing;

insert into auth.identities (
  provider_id,
  user_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
) values (
  'd3a00000-0000-4000-8000-000000000001',
  'd3a00000-0000-4000-8000-000000000001',
  '{"sub":"d3a00000-0000-4000-8000-000000000001","email":"dev@handschlag.local","email_verified":true,"phone_verified":false}'::jsonb,
  'email',
  now(),
  now(),
  now()
)
on conflict (provider_id, provider) do nothing;

insert into public.betriebe (id, name, module)
values (
  'd3a00000-0000-4000-8000-000000000010',
  'Handschlag Entwicklungsbetrieb',
  array['geselle', 'buero', 'booster']::text[]
)
on conflict (id) do nothing;

insert into public.mitgliedschaften (betrieb_id, user_id, rolle, anzeigename)
values (
  'd3a00000-0000-4000-8000-000000000010',
  'd3a00000-0000-4000-8000-000000000001',
  'administrator',
  'Entwicklungs-Dummy'
)
on conflict (betrieb_id, user_id) do update
set rolle = 'administrator', anzeigename = 'Entwicklungs-Dummy';

commit;
