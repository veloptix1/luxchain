// Niveaux de commission et paliers de bonus : noms, montants, seuils, ajout et suppression.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { saveLevel, saveTier, deleteTier } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function Offres({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: levels } = await supabase.from("commission_levels").select("level, label, rate").order("level");
  const { data: tiers } = await supabase
    .from("tier_bonuses")
    .select("name, required, bonus, sort_order")
    .order("sort_order");

  return (
    <AdminShell title="Niveaux & paliers" active="/admin/offres" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Commissions par niveau</h2>
        <p className={styles.muted}>
          Versées au parrain à chaque activation d’un filleul de ce niveau. Un montant à 0 désactive le niveau.
        </p>
        {(levels ?? []).map((l: any) => (
          <form key={l.level} action={saveLevel} className={styles.stack}>
            <input type="hidden" name="level" value={l.level} />
            <label className={styles.field}>
              Nom affiché
              <input className={styles.input} name="label" defaultValue={l.label} required />
            </label>
            <label className={styles.field}>
              Montant ($)
              <input className={styles.input} name="rate" inputMode="decimal" defaultValue={String(l.rate)} required />
            </label>
            <button type="submit" className={styles.btnPrimary}>Enregistrer le niveau {l.level}</button>
          </form>
        ))}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Paliers de bonus</h2>
        <p className={styles.muted}>
          Un bonus est versé une seule fois, quand le parrain atteint le nombre de filleuls directs activés.
          Modifier un seuil ne rembourse pas les bonus déjà versés.
        </p>

        {(tiers ?? []).map((t: any) => (
          <div key={t.name} className={styles.req}>
            <form action={saveTier} className={styles.stack}>
              <input type="hidden" name="old" value={t.name} />
              <label className={styles.field}>
                Nom
                <input className={styles.input} name="name" defaultValue={t.name} required />
              </label>
              <label className={styles.field}>
                Filleuls directs requis
                <input className={styles.input} name="required" type="number" min={1} defaultValue={t.required} required />
              </label>
              <label className={styles.field}>
                Bonus ($)
                <input className={styles.input} name="bonus" inputMode="decimal" defaultValue={String(t.bonus)} required />
              </label>
              <label className={styles.field}>
                Ordre
                <input className={styles.input} name="order" type="number" defaultValue={t.sort_order ?? 0} />
              </label>
              <button type="submit" className={styles.btnPrimary}>Enregistrer « {t.name} »</button>
            </form>
            <form action={deleteTier}>
              <input type="hidden" name="name" value={t.name} />
              <button type="submit" className={styles.btnBad}>Supprimer ce palier</button>
            </form>
          </div>
        ))}

        <div className={styles.req}>
          <p className={styles.cardTitle}>Ajouter un palier</p>
          <form action={saveTier} className={styles.stack}>
            <label className={styles.field}>
              Nom
              <input className={styles.input} name="name" required />
            </label>
            <label className={styles.field}>
              Filleuls directs requis
              <input className={styles.input} name="required" type="number" min={1} required />
            </label>
            <label className={styles.field}>
              Bonus ($)
              <input className={styles.input} name="bonus" inputMode="decimal" required />
            </label>
            <label className={styles.field}>
              Ordre
              <input className={styles.input} name="order" type="number" defaultValue={0} />
            </label>
            <button type="submit" className={styles.btnPrimary}>Ajouter le palier</button>
          </form>
        </div>
      </section>
    </AdminShell>
  );
}
