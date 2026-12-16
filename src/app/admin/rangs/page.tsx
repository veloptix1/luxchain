// Tour de contrôle des rangs : nom, seuil, coût d'upgrade, gains et bonus.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { saveRank } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function AdminRangs({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("ranks")
    .select("level, name, referrals_required, upgrade_cost, reward_self, reward_parent, bonus")
    .order("level");

  return (
    <AdminShell title="Rangs" active="/admin/rangs" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Les 12 rangs</h2>
        <p className={styles.muted}>
          Le rang d’un membre dépend de son nombre de filleuls directs actifs. Une modification s’applique à tous les comptes.
        </p>
      </section>
      {(data ?? []).map((r: any) => (
        <section key={r.level} className={styles.card}>
          <h2 className={styles.cardTitle}>Niveau {r.level} · {r.name}</h2>
          <form action={saveRank} className={styles.stack}>
            <input type="hidden" name="level" value={r.level} />
            <label className={styles.field}>Nom
              <input className={styles.input} name="name" defaultValue={r.name} required />
            </label>
            <label className={styles.field}>Filleuls directs requis
              <input className={styles.input} name="required" inputMode="numeric" defaultValue={r.referrals_required} required />
            </label>
            <label className={styles.field}>Coût d’upgrade ($)
              <input className={styles.input} name="cost" inputMode="decimal" defaultValue={r.upgrade_cost ?? ""} />
            </label>
            <label className={styles.field}>Gain « vous » ($)
              <input className={styles.input} name="self" inputMode="decimal" defaultValue={r.reward_self ?? ""} />
            </label>
            <label className={styles.field}>Gain « parrain » ($)
              <input className={styles.input} name="parent" inputMode="decimal" defaultValue={r.reward_parent ?? ""} />
            </label>
            <label className={styles.field}>Bonus unique au franchissement ($)
              <input className={styles.input} name="bonus" inputMode="decimal" defaultValue={r.bonus ?? 0} />
            </label>
            <button type="submit" className={styles.btnPrimary}>Enregistrer</button>
          </form>
        </section>
      ))}
    </AdminShell>
  );
}
