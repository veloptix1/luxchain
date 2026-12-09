-- ============================================================
-- TOUR DE CONTRÔLE ADMIN
-- Toutes les fonctions vérifient is_admin avant d'agir.
-- ============================================================

-- 1. Journal d'administration
create table if not exists admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references profiles(id) on delete set null,
  action text not null,
  target_id uuid,
  detail text,
  created_at timestamptz not null default now()
);

alter table admin_logs enable row level security;

drop policy if exists "admin lit le journal" on admin_logs;
create policy "admin lit le journal" on admin_logs
  for select using (exists (select 1 from profiles where id = auth.uid() and is_admin));

drop policy if exists "admin écrit au journal" on admin_logs;
create policy "admin écrit au journal" on admin_logs
  for insert with check (exists (select 1 from profiles where id = auth.uid() and is_admin));

-- 2. Vérification du rôle (appelée par les autres fonctions)
create or replace function admin_check() returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Accès refusé';
  end if;
end $$;

-- 3. Écriture dans le journal (interne uniquement)
create or replace function log_admin(p_action text, p_target uuid, p_detail text) returns void
language sql security definer set search_path = public as $$
  insert into admin_logs (admin_id, action, target_id, detail)
  values (auth.uid(), p_action, p_target, p_detail);
$$;

revoke execute on function log_admin(text, uuid, text) from public, anon, authenticated;
revoke execute on function admin_check() from public, anon, authenticated;

-- 4. Statistiques globales
create or replace function admin_stats() returns json
language plpgsql security definer set search_path = public as $$
begin
  perform admin_check();
  return json_build_object(
    'users', (select count(*) from profiles),
    'active', (select count(*) from profiles where is_active),
    'admins', (select count(*) from profiles where is_admin),
    'pending', (select count(*) from payment_requests where status = 'pending'),
    'approved', (select count(*) from payment_requests where status = 'approved'),
    'rejected', (select count(*) from payment_requests where status = 'rejected'),
    'balance_total', (select coalesce(sum(balance), 0) from profiles)
  );
end $$;

-- 5. Liste des utilisateurs (avec e-mail, depuis auth.users)
create or replace function admin_list_users(
  p_search text default null,
  p_filter text default 'all',
  p_limit int default 100,
  p_offset int default 0
)
returns table (
  id uuid, email text, full_name text, is_active boolean, is_admin boolean,
  balance numeric, direct_referrals_count int, current_tier text,
  referral_code text, created_at timestamptz
)
language plpgsql security definer set search_path = public, auth as $$
#variable_conflict use_column
begin
  perform admin_check();
  return query
    select p.id, u.email::text, p.full_name, p.is_active, p.is_admin,
           p.balance::numeric, p.direct_referrals_count::int, p.current_tier::text,
           p.referral_code::text, u.created_at
    from profiles p
    join auth.users u on u.id = p.id
    where (p_search is null or p_search = ''
           or u.email ilike '%' || p_search || '%'
           or p.full_name ilike '%' || p_search || '%')
      and (p_filter = 'all'
           or (p_filter = 'active' and p.is_active)
           or (p_filter = 'pending' and not p.is_active)
           or (p_filter = 'admins' and p.is_admin))
    order by u.created_at desc
    limit p_limit offset p_offset;
end $$;

-- 6. Fiche d'un utilisateur
create or replace function admin_get_user(p_id uuid)
returns table (
  id uuid, email text, full_name text, is_active boolean, is_admin boolean,
  balance numeric, direct_referrals_count int, current_tier text,
  referral_code text, created_at timestamptz
)
language plpgsql security definer set search_path = public, auth as $$
#variable_conflict use_column
begin
  perform admin_check();
  return query
    select p.id, u.email::text, p.full_name, p.is_active, p.is_admin,
           p.balance::numeric, p.direct_referrals_count::int, p.current_tier::text,
           p.referral_code::text, u.created_at
    from profiles p
    join auth.users u on u.id = p.id
    where p.id = p_id;
end $$;

-- 7. Activer / désactiver un compte
create or replace function admin_set_user_active(p_user uuid, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform admin_check();
  if p_user = auth.uid() and not p_active then
    raise exception 'Vous ne pouvez pas désactiver votre propre compte';
  end if;
  update profiles set is_active = p_active where id = p_user;
  if not found then raise exception 'Utilisateur introuvable'; end if;
  perform log_admin(case when p_active then 'compte_active' else 'compte_desactive' end, p_user, null);
end $$;

-- 8. Donner / retirer les droits admin
create or replace function admin_set_user_admin(p_user uuid, p_admin boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform admin_check();
  if p_user = auth.uid() and not p_admin then
    raise exception 'Vous ne pouvez pas retirer vos propres droits admin';
  end if;
  update profiles set is_admin = p_admin where id = p_user;
  if not found then raise exception 'Utilisateur introuvable'; end if;
  perform log_admin(case when p_admin then 'admin_accorde' else 'admin_retire' end, p_user, null);
end $$;

-- 9. Ajuster le solde (positif ou négatif, jamais sous zéro)
create or replace function admin_adjust_balance(p_user uuid, p_amount numeric, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare v_new numeric;
begin
  perform admin_check();
  if p_amount is null or p_amount = 0 then raise exception 'Montant invalide'; end if;
  update profiles set balance = coalesce(balance, 0) + p_amount
    where id = p_user returning balance into v_new;
  if not found then raise exception 'Utilisateur introuvable'; end if;
  if v_new < 0 then raise exception 'Solde insuffisant : le solde ne peut pas devenir négatif'; end if;
  perform log_admin('solde_ajuste', p_user,
    format('%s$ (%s), nouveau solde %s$', p_amount, coalesce(p_reason, 'sans motif'), v_new));
end $$;

-- 10. Approbation et refus, désormais journalisés
create or replace function approve_payment(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  perform admin_check();
  update payment_requests set status = 'approved', reviewed_at = now()
    where id = p_id and status = 'pending'
    returning user_id into v_user;
  if v_user is null then raise exception 'Demande introuvable ou déjà traitée'; end if;
  update profiles set is_active = true where id = v_user;
  perform log_admin('paiement_approuve', v_user, 'demande ' || p_id);
end $$;

create or replace function reject_payment(p_id uuid, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  perform admin_check();
  update payment_requests set status = 'rejected', admin_note = p_note, reviewed_at = now()
    where id = p_id and status = 'pending'
    returning user_id into v_user;
  if v_user is null then raise exception 'Demande introuvable ou déjà traitée'; end if;
  perform log_admin('paiement_refuse', v_user, coalesce(p_note, 'sans motif'));
end $$;

-- 11. Droits d'exécution : uniquement pour les utilisateurs connectés (le contrôle admin est dans les fonctions)
grant execute on function admin_stats() to authenticated;
grant execute on function admin_list_users(text, text, int, int) to authenticated;
grant execute on function admin_get_user(uuid) to authenticated;
grant execute on function admin_set_user_active(uuid, boolean) to authenticated;
grant execute on function admin_set_user_admin(uuid, boolean) to authenticated;
grant execute on function admin_adjust_balance(uuid, numeric, text) to authenticated;
grant execute on function approve_payment(uuid) to authenticated;
grant execute on function reject_payment(uuid, text) to authenticated;
