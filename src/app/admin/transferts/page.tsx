// Tous les transferts USDT reçus sur la blockchain, rattachés ou non à un membre.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";

const one = (x: any) => (Array.isArray(x) ? x[0] : x);

export default async function Transferts() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("chain_transfers")
    .select("id, tx_hash, from_addr, value, block_time, confirmations, status, payment_requests(id, expected_amount, profiles(full_name))")
    .order("seen_at", { ascending: false })
    .limit(200);
  const list = (data ?? []) as any[];

  return (
    <AdminShell title="Transferts USDT" active="/admin/transferts">
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Transferts reçus ({list.length})</h2>
        {list.length === 0 && <p className={styles.muted}>Aucun transfert enregistré pour le moment.</p>}
        {list.map((t) => {
          const req = one(t.payment_requests);
          const prof = one(req?.profiles);
          return (
            <div key={t.id} className={styles.req}>
              <div className={styles.reqHead}>
                <strong>{t.value} USDT</strong>
                <span className={styles.badge}>{t.status} · {t.confirmations} conf.</span>
              </div>
              <span className={styles.muted}>Expéditeur : {t.from_addr}</span>
              <span className={styles.muted}>Reçu le : {t.block_time ? new Date(t.block_time).toLocaleString("fr-FR") : "—"}</span>
              <span className={styles.muted}>
                Membre : {prof?.full_name ?? "Non rattaché"}
                {req ? ` · montant attendu ${req.expected_amount} USDT` : ""}
              </span>
              <a href={`https://bscscan.com/tx/${t.tx_hash}`} target="_blank" rel="noopener noreferrer" className={styles.link}>
                Voir sur BscScan ↗
              </a>
              <code className={styles.hash}>{t.tx_hash}</code>
            </div>
          );
        })}
      </section>
    </AdminShell>
  );
}
