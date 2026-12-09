// Fiche d'un utilisateur : infos, activation, droits admin, solde et historique.
import { notFound } from "next/navigation";
import AdminShell from "../../AdminShell";
import styles from "../../control.module.css";
import { requireAdmin, money, type UserRow } from "../../shared";
import { setUserActive, setUserAdmin, adjustBalance } from "../../actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; err?: string }>;
};

const LABELS: Record<string, string> = {
  compte_active: "Compte activé",
  compte_desactive: "Compte désactivé",
  admin_accorde: "Droits admin accordés",
  admin_retire: "Droits admin retirés",
  solde_ajuste: "Solde ajusté",
  paiement_approuve: "Paiement approuvé",
  paiement_refuse: "Paiement refusé",
  devise_ajoutee: "Devise ajoutée",
  devise_modifiee: "Devise modifiée",
};

export default async function FicheUtilisateur({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase, userId } = await requireAdmin();

  const { data } = await supabase.rpc("admin_get_user", { p_id: id });
  const u = (Array.isArray(data) ? data[0] : data) as UserRow | null;
  if (!u) notFound();

  const { data: logs } = await supabase
    .from("admin_logs")
    .select("id, action, detail, created_at")
    .eq("target_id", id)
    .order("created_at", { ascending: false })
    .limit(20);

  const isSelf = u.id === userId;

  return (
    <AdminShell title="Fiche utilisateur" active="/admin/utilisateurs" ok={sp.ok} err={sp.err}>
      {/* Identité */}
      <section className={styles.card}>
        <div className={styles.profile}>
          <span className={styles.avatarLg}>{(u.full_name || u.email).charAt(0).toUpperCase()}</span>
          <div>
            <h2 className={styles.name}>{u.full_name || "Sans nom"}</h2>
            <p className={styles.muted}>{u.email}</p>
          </div>
        </div>
        <dl className={styles.dl}>
          <div><dt>Statut</dt><dd className={u.is_active ? styles.ok : styles.bad}>{u.is_active ? "Actif" : "Inactif"}</dd></div>
          <div><dt>Rôle</dt><dd>{u.is_admin ? "Administrateur" : "Membre"}</dd></div>
          <div><dt>Palier</dt><dd>{u.current_tier ?? "Membre"}</dd></div>
          <div><dt>Filleuls directs</dt><dd>{u.direct_referrals_count ?? 0}</dd></div>
          <div><dt>Solde</dt><dd>${money(u.balance)}</dd></div>
          <div><dt>Code parrainage</dt><dd>{u.referral_code ?? "—"}</dd></div>
          <div><dt>Inscrit le</dt><dd>{new Date(u.created_at).toLocaleDateString("fr-FR")}</dd></div>
          <div><dt>Identifiant</dt><dd className={styles.mono}>{u.id}</dd></div>
        </dl>
      </section>

      {/* Activation */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Accès au compte</h2>
        <form action={setUserActive}>
          <input type="hidden" name="id" value={u.id} />
          <input type="hidden" name="active" value={u.is_active ? "0" : "1"} />
          <button type="submit" className={u.is_active ? styles.btnBad : styles.btnOk} disabled={isSelf && u.is_active}>
            {u.is_active ? "Désactiver le compte" : "Activer le compte"}
          </button>
        </form>
        {isSelf && <p className={styles.muted}>Vous ne pouvez pas désactiver votre propre compte.</p>}
      </section>

      {/* Droits admin */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Droits administrateur</h2>
        <form action={setUserAdmin}>
          <input type="hidden" name="id" value={u.id} />
          <input type="hidden" name="admin" value={u.is_admin ? "0" : "1"} />
          <button type="submit" className={u.is_admin ? styles.btnBad : styles.btnPrimary} disabled={isSelf && u.is_admin}>
            {u.is_admin ? "Retirer les droits admin" : "Donner les droits admin"}
          </button>
        </form>
        {isSelf && <p className={styles.muted}>Vous ne pouvez pas retirer vos propres droits.</p>}
      </section>

      {/* Solde */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Ajuster le solde</h2>
        <form action={adjustBalance} className={styles.stack}>
          <input type="hidden" name="id" value={u.id} />
          <label className={styles.field}>
            Montant (négatif pour retirer)
            <input className={styles.input} name="amount" type="text" inputMode="decimal" placeholder="ex. 10 ou -5" required />
          </label>
          <label className={styles.field}>
            Motif
            <input className={styles.input} name="reason" placeholder="ex. bonus, correction" />
          </label>
          <button type="submit" className={styles.btnPrimary}>Appliquer</button>
        </form>
      </section>

      {/* Historique */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Historique des actions</h2>
        {(logs ?? []).length === 0 && <p className={styles.muted}>Aucune action enregistrée pour cet utilisateur.</p>}
        <ul className={styles.logs}>
          {(logs ?? []).map((l: any) => (
            <li key={l.id} className={styles.log}>
              <span className={styles.logAction}>{LABELS[l.action] ?? l.action}</span>
              {l.detail && <span className={styles.muted}>{l.detail}</span>}
              <span className={styles.logDate}>{new Date(l.created_at).toLocaleString("fr-FR")}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}
