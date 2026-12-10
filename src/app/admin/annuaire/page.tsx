// Import de l'annuaire depuis un fichier .vcf.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { importContacts } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function AdminAnnuaire({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: total } = await supabase.rpc("admin_count_contacts");

  return (
    <AdminShell title="Annuaire" active="/admin/annuaire" ok={sp.ok} err={sp.err}>
      <section className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Contacts publiés</span>
          <span className={styles.statValue}>{total ?? 0}</span>
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Importer un fichier .vcf</h2>
        <p className={styles.muted}>
          Seuls les membres actifs voient ces contacts. Les doublons de numéro sont ignorés, donc un nouvel import ne crée pas de double.
        </p>
        <form action={importContacts} className={styles.stack} encType="multipart/form-data">
          <label className={styles.field}>
            Fichier
            <input className={styles.input} name="file" type="file" accept=".vcf,text/vcard" required />
          </label>
          <label className={styles.field} style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
            <input type="checkbox" name="consent" required style={{ marginTop: 3 }} />
            Je confirme que chaque personne de ce fichier a donné sa permission pour publier son contact dans l’annuaire LuxChain.
          </label>
          <button type="submit" className={styles.btnPrimary}>Importer</button>
        </form>
      </section>
    </AdminShell>
  );
}
