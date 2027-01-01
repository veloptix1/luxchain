// Admin : CRUD des paliers de boost minage.
import AdminShell from "../../AdminShell";
import styles from "../../control.module.css";
import { requireAdmin } from "../../shared";
import { savePlan } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };
type Plan = {
  id: number; min_usd: number; max_usd: number | null;
  daily_rate: number; duration_days: number;
  enabled: boolean; sort_order: number;
};

export default async function AdminBoosts({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.rpc("admin_mining_boost_plans");
  const plans = (data ?? []) as Plan[];

  return (
    <AdminShell title="Boosts minage" active="/admin/minage" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Paliers existants</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {plans.map((p) => (
            <form key={p.id} action={savePlan} className={styles.stack}
              style={{ border: "1px solid #e5e7eb", borderRadius: 14, padding: 14 }}>
              <input type="hidden" name="id" value={p.id} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                <label className={styles.field}>
                  Min ($)
                  <input className={styles.input} name="min_usd" inputMode="decimal" defaultValue={p.min_usd} required />
                </label>
                <label className={styles.field}>
                  Max ($) — vide = sans plafond
                  <input className={styles.input} name="max_usd" inputMode="decimal" defaultValue={p.max_usd ?? ""} />
                </label>
                <label className={styles.field}>
                  Taux journalier (ex. 0.008)
                  <input className={styles.input} name="daily_rate" inputMode="decimal" defaultValue={p.daily_rate} required />
                </label>
                <label className={styles.field}>
                  Durée (jours)
                  <input className={styles.input} name="duration_days" inputMode="numeric" defaultValue={p.duration_days} required />
                </label>
                <label className={styles.field}>
                  Ordre
                  <input className={styles.input} name="sort_order" inputMode="numeric" defaultValue={p.sort_order} />
                </label>
                <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <input type="checkbox" name="enabled" defaultChecked={p.enabled} />
                  Activé
                </label>
              </div>
              <button type="submit" className={styles.btnPrimary}>Enregistrer</button>
            </form>
          ))}
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Ajouter un palier</h2>
        <form action={savePlan} className={styles.stack}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            <label className={styles.field}>
              Min ($)
              <input className={styles.input} name="min_usd" inputMode="decimal" required />
            </label>
            <label className={styles.field}>
              Max ($) — vide = sans plafond
              <input className={styles.input} name="max_usd" inputMode="decimal" />
            </label>
            <label className={styles.field}>
              Taux journalier (ex. 0.02 = 2%)
              <input className={styles.input} name="daily_rate" inputMode="decimal" required />
            </label>
            <label className={styles.field}>
              Durée (jours)
              <input className={styles.input} name="duration_days" inputMode="numeric" defaultValue={63} required />
            </label>
            <label className={styles.field}>
              Ordre
              <input className={styles.input} name="sort_order" inputMode="numeric" defaultValue={10} />
            </label>
            <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <input type="checkbox" name="enabled" defaultChecked />
              Activé
            </label>
          </div>
          <button type="submit" className={styles.btnPrimary}>Ajouter</button>
        </form>
      </section>
    </AdminShell>
  );
}
