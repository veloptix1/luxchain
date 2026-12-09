// Journal de toutes les actions administrateur, les plus récentes en premier.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";

type Flash = { ok?: string; err?: string };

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

export default async function Journal({ searchParams }: { searchParams: Promise<Flash> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: logs, error } = await supabase
    .from("admin_logs")
    .select("id, action, detail, target_id, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AdminShell title="Journal" active="/admin/journal" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Dernières actions ({logs?.length ?? 0})</h2>
        {error && <div className={styles.errMsg}>{error.message}</div>}
        {(logs ?? []).length === 0 && !error && <p className={styles.muted}>Aucune action pour l’instant.</p>}
        <ul className={styles.logs}>
          {(logs ?? []).map((l: any) => (
            <li key={l.id} className={styles.log}>
              <span className={styles.logAction}>{LABELS[l.action] ?? l.action}</span>
              {l.detail && <span className={styles.muted}>{l.detail}</span>}
              {l.target_id && (
                <a href={`/admin/utilisateurs/${l.target_id}`} className={styles.link}>Voir l’utilisateur</a>
              )}
              <span className={styles.logDate}>{new Date(l.created_at).toLocaleString("fr-FR")}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}
