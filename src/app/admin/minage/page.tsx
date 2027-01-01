// Minage côté admin : activation, montant par minage, stats du jour + lien vers boosts.
import Link from "next/link";
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { saveMining } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };
type Today = { enabled: boolean; reward: number | string; count: number; total: number | string };

export default async function AdminMinage({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.rpc("admin_mining_today");
  const st = (data ?? { enabled: false, reward: 0, count: 0, total: 0 }) as Today;

  return (
    <AdminShell title="Minage" active="/admin/minage" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Réglages</h2>
        <form action={saveMining} className={styles.stack}>
          <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <input type="checkbox" name="enabled" defaultChecked={st.enabled} />
            Minage activé pour les membres
          </label>
          <label className={styles.field}>
            Montant par minage ($)
            <input className={styles.input} name="reward" inputMode="decimal" defaultValue={String(st.reward)} required />
          </label>
          <button type="submit" className={styles.btnPrimary}>Enregistrer</button>
        </form>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Aujourd’hui (UTC)</h2>
        <p className={styles.muted}>Minages effectués : {st.count}</p>
        <p className={styles.muted}>Total distribué : {Number(st.total).toFixed(2)} $</p>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Boosts</h2>
        <p className={styles.muted}>Gérer les paliers, les taux et les durées.</p>
        <Link href="/admin/minage/boosts" className={styles.btnPrimary} style={{ display: "inline-block", marginTop: 12 }}>
          Gérer les paliers de boost →
        </Link>
      </section>
    </AdminShell>
  );
}
