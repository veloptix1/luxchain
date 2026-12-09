// Gestion des devises et de leurs adresses de réception.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import form from "../admin.module.css";
import { requireAdmin } from "../shared";
import { saveCurrency } from "../actions";

type Flash = { ok?: string; err?: string };

function CurrencyForm({ c }: { c?: any }) {
  return (
    <form action={saveCurrency} className={form.cur}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className={form.row2}>
        <label className={form.field}>Code
          <input className={form.input} name="code" defaultValue={c?.code ?? ""} required />
        </label>
        <label className={form.field}>Nom
          <input className={form.input} name="name" defaultValue={c?.name ?? ""} required />
        </label>
      </div>
      <label className={form.field}>Réseau
        <input className={form.input} name="network" defaultValue={c?.network ?? ""} required />
      </label>
      <label className={form.field}>Adresse de réception
        <input className={form.input} name="address" defaultValue={c?.address ?? ""} placeholder="Adresse publique" />
      </label>
      <label className={form.field}>Mémo / destination tag (optionnel)
        <input className={form.input} name="memo" defaultValue={c?.memo ?? ""} />
      </label>
      <label className={form.field}>Explication pour l’utilisateur
        <textarea className={form.input} name="explanation" rows={3} defaultValue={c?.explanation ?? ""} />
      </label>
      <div className={form.row2}>
        <label className={form.field}>Ordre
          <input className={form.input} name="sort_order" type="number" defaultValue={c?.sort_order ?? 0} />
        </label>
        <label className={form.check}>
          <input type="checkbox" name="is_active" defaultChecked={c ? c.is_active : true} />
          Active
        </label>
      </div>
      <button type="submit" className={form.btnPrimary}>{c ? "Enregistrer" : "Ajouter la devise"}</button>
    </form>
  );
}

export default async function Devises({ searchParams }: { searchParams: Promise<Flash> }) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: currencies } = await supabase.from("crypto_currencies").select("*").order("sort_order");

  return (
    <AdminShell title="Devises" active="/admin/devises" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Ajouter une devise</h2>
        <details className={form.details}>
          <summary>Ouvrir le formulaire</summary>
          <CurrencyForm />
        </details>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Devises et adresses</h2>
        <p className={styles.muted}>Une devise n’apparaît aux utilisateurs que si elle est active et qu’une adresse est renseignée.</p>
        {(currencies ?? []).map((c: any) => (
          <details key={c.id} className={form.details}>
            <summary>
              <span>{c.name} · {c.network}</span>
              <span className={c.is_active && c.address ? form.on : form.off}>
                {c.is_active && c.address ? "Visible" : "Masquée"}
              </span>
            </summary>
            <CurrencyForm c={c} />
          </details>
        ))}
      </section>
    </AdminShell>
  );
}
