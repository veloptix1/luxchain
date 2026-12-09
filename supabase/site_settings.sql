-- Réglages du site, modifiables par l'admin (coordonnées du support, etc.)
create table if not exists site_settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

alter table site_settings enable row level security;

-- Lecture pour tous les utilisateurs connectés (pages publiques du site)
drop policy if exists "reglages lisibles" on site_settings;
create policy "reglages lisibles" on site_settings
  for select using (auth.role() = 'authenticated');

-- Écriture : admin uniquement, via la fonction ci-dessous
create or replace function admin_set_setting(p_key text, p_value text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform admin_check();
  insert into site_settings (key, value, updated_at)
  values (p_key, coalesce(p_value, ''), now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  perform log_admin('reglage_modifie', null, p_key);
end $$;

grant execute on function admin_set_setting(text, text) to authenticated;

-- Valeurs de départ (à modifier depuis /admin/reglages)
insert into site_settings (key, value) values
  ('support_email', 'support@luxchain.app'),
  ('support_whatsapp', ''),
  ('support_telegram', ''),
  ('support_horaires', 'Lun–Sam, 9h–18h (GMT)')
on conflict (key) do nothing;
