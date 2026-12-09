// Vue d'ensemble : chiffres clés, accès rapides et paiements à traiter.
import Link from "next/link";
import AdminShell from "./AdminShell";
import styles from "./control.module.css";
import { requireAdmin, explorer, money } from "./shared";
import { approvePayment, rejectPayment } from "./actions";

type Flash = { ok?: string; err?: string };

const one = (x: any) => (Array.isArray(x) ? x[0] : x);

export default async function AdminHome({ searchParams }: { searchParams: Promise<Flash> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: statsRaw } = await supabase.rpc("admin_stats");
  const s = (statsRaw ?? {}) as Record<string, number>;

  const { data: pendingRaw } = await supabase
    .from("payment_requests")
    .select("id, tx_hash, created_at, profiles(full_name), crypto_currencies(name, network)")
    .eq("status", "pending")
    .order("created_at")
    .limit(30);
  const pending = (pendingRaw ?? []) as any[];

  return (
    <AdminShell title="Tour de contrôle" active="/admin" ok={sp.ok} err={sp.err}>
      {/* Chiffres clés */}
      <section className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Utilisateurs</span>
          <span className={styles.statValue}>{s.users ?? 0}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Comptes actifs</span>
          <span className={styles.statValue}>{s.active ?? 0}</span>
        </div>
        <div className={`${styles.stat} ${(s.pending ?? 0) > 0 ? styles.statAlert : ""}`}>
          <span className={styles.statLabel}>Paiements à traiter</span>
          <span className={styles.statValue}>{s.pending ?? 0}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Solde total</span>
          <span className={styles.statValue}>${money(s.balance_total ?? 0)}</span>
        </div>
      </section>

      {/* Accès rapides */}
      <section className={styles.tiles}>
        <Link href="/admin/utilisateurs" className={styles.tile}>Utilisateurs</Link>
        <Link href="/admin/devises" className={styles.tile}>Devises</Link>
        <Link href="/admin/journal" className={styles.tile}>Journal</Link>
      </section>

      {/* Paiements en attente */}
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Paiements à vérifier ({pending.length})</h2>
        {pending.length === 0 && <p className={styles.muted}>Aucune demande en attente.</p>}

        {pending.map((p) => {
          const cur = one(p.crypto_currencies);
          const prof = one(p.profiles);
          const url = explorer(cur?.network ?? "", p.tx_hash);
          return (
            <div key={p.id} className={styles.req}>
              <div className={styles.reqHead}>
                <strong>{prof?.full_name ?? "Utilisateur"}</strong>
                <span className={styles.badge}>{cur?.name} · {cur?.network}</span>
              </div>
              <code className={styles.hash}>{p.tx_hash}</code>
              <span className={styles.muted}>{new Date(p.created_at).toLocaleString("fr-FR")}</span>
              {url && (
                <a href={url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  Vérifier sur l’explorateur ↗
                </a>
              )}
              <div className={styles.reqBtns}>
                <form action={approvePayment}>
                  <input type="hidden" name="id" value={p.id} />
                  <button type="submit" className={styles.btnOk}>Approuver et activer</button>
                </form>
                <form action={rejectPayment} className={styles.stack}>
                  <input type="hidden" name="id" value={p.id} />
                  <input className={styles.input} name="note" placeholder="Motif du refus (optionnel)" />
                  <button type="submit" className={styles.btnBad}>Refuser</button>
                </form>
              </div>
            </div>
          );
        })}
      </section>
    </AdminShell>
  );
}
