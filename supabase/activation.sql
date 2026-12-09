-- 1. Colonne admin
alter table profiles add column if not exists is_admin boolean not null default false;

-- 2. Devises (gérées par l'admin)
create table if not exists crypto_currencies (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  network text not null,
  address text,
  memo text,
  explanation text,
  is_active boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Demandes de paiement
create table if not exists payment_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  currency_id uuid not null references crypto_currencies(id),
  tx_hash text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- Un même hash ne peut être soumis qu'une fois par devise
create unique index if not exists payment_requests_tx_unique
  on payment_requests (currency_id, lower(tx_hash));

-- 4. Sécurité (RLS)
alter table crypto_currencies enable row level security;
alter table payment_requests enable row level security;

create policy "devises lisibles par les connectés" on crypto_currencies
  for select using (auth.role() = 'authenticated');

create policy "admin gère les devises" on crypto_currencies
  for all
  using (exists (select 1 from profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from profiles where id = auth.uid() and is_admin));

create policy "utilisateur voit ses demandes" on payment_requests
  for select using (auth.uid() = user_id);

create policy "utilisateur envoie une demande" on payment_requests
  for insert with check (auth.uid() = user_id and status = 'pending');

create policy "admin voit toutes les demandes" on payment_requests
  for select using (exists (select 1 from profiles where id = auth.uid() and is_admin));

-- 5. Protection : un utilisateur ne peut pas s'activer ni se rendre admin lui-même
create or replace function protect_profile_flags() returns trigger
language plpgsql as $$
begin
  if (new.is_active is distinct from old.is_active or new.is_admin is distinct from old.is_admin)
     and auth.uid() is not null
     and not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Modification non autorisée';
  end if;
  return new;
end $$;

drop trigger if exists protect_profile_flags_trg on profiles;
create trigger protect_profile_flags_trg before update on profiles
  for each row execute function protect_profile_flags();

-- 6. Fonctions d'approbation / refus (réservées à l'admin)
create or replace function approve_payment(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Accès refusé';
  end if;
  update payment_requests set status = 'approved', reviewed_at = now()
    where id = p_id and status = 'pending'
    returning user_id into v_user;
  if v_user is null then
    raise exception 'Demande introuvable ou déjà traitée';
  end if;
  update profiles set is_active = true where id = v_user;
end $$;

create or replace function reject_payment(p_id uuid, p_note text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Accès refusé';
  end if;
  update payment_requests set status = 'rejected', admin_note = p_note, reviewed_at = now()
    where id = p_id and status = 'pending';
end $$;

revoke execute on function approve_payment(uuid) from public;
revoke execute on function reject_payment(uuid, text) from public;
grant execute on function approve_payment(uuid) to authenticated;
grant execute on function reject_payment(uuid, text) to authenticated;

-- 7. Devises de départ (sans adresse, inactives : à configurer dans /admin)
insert into crypto_currencies (code, name, network, memo, explanation, sort_order, is_active) values
('USDT_BEP20', 'USDT', 'BNB Smart Chain (BEP20)', null,
 'Stablecoin indexé sur le dollar américain. Envoyez uniquement de l’USDT sur le réseau BEP20 : un envoi sur un autre réseau sera perdu.', 1, false),
('BNB', 'BNB', 'BNB Smart Chain (BSC)', null,
 'Monnaie native de la BNB Chain. Frais de transaction très bas et confirmation rapide.', 2, false),
('BTC', 'Bitcoin', 'Réseau Bitcoin', null,
 'La cryptomonnaie la plus connue. Confirmation en quelques minutes à une heure selon les frais. Le cours peut varier.', 3, false),
('SOL', 'Solana', 'Réseau Solana', null,
 'Blockchain très rapide avec des frais très faibles. Envoyez bien du SOL natif.', 4, false),
('ETH', 'Ethereum', 'Réseau Ethereum', null,
 'Monnaie native d’Ethereum. Les frais de réseau varient selon l’affluence.', 5, false),
('XRP', 'XRP', 'Réseau XRP Ledger', 'Destination tag obligatoire',
 'Paiement rapide et peu coûteux. Le destination tag doit être renseigné, sinon le paiement ne sera pas attribué.', 6, false)
on conflict (code) do nothing;
