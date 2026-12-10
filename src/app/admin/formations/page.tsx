// Gestion des formations : liste, ajout, modification, suppression.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { saveFormation, deleteFormation } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type F = {
  id: string; title: string; description: string | null; image_url: string | null;
  resource_url: string | null; category: string | null; duration: string | null;
  sort_order: number; is_published: boolean;
};

function Form({ f }: { f?: F }) {
  return (
    <form action={saveFormation} className={styles.stack} encType="multipart/form-data">
      {f && <input type="hidden" name="id" value={f.id} />}
      {f?.image_url && <input type="hidden" name="current_image" value={f.image_url} />}
      <label className={styles.field}>Titre
        <input className={styles.input} name="title" defaultValue={f?.title ?? ""} required />
      </label>
      <label className={styles.field}>Description
        <textarea className={styles.input} name="description" rows={4} defaultValue={f?.description ?? ""} />
      </label>
      <label className={styles.field}>Lien de la ressource (vidéo, PDF, page)
        <input className={styles.input} name="resource_url" type="url" placeholder="https://" defaultValue={f?.resource_url ?? ""} />
      </label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <label className={styles.field}>Catégorie
          <input className={styles.input} name="category" defaultValue={f?.category ?? ""} placeholder="ex. Débutant" />
        </label>
        <label className={styles.field}>Durée
          <input className={styles.input} name="duration" defaultValue={f?.duration ?? ""} placeholder="ex. 12 min" />
        </label>
      </div>
      <label className={styles.field}>Image
        <input className={styles.input} name="image" type="file" accept="image/*" />
        {f?.image_url && <span className={styles.muted}>Image actuelle conservée si aucun fichier n’est choisi.</span>}
      </label>
      <label className={styles.field}>Ordre d’affichage
        <input className={styles.input} name="sort_order" type="number" defaultValue={f?.sort_order ?? 0} />
      </label>
      <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <input type="checkbox" name="is_published" defaultChecked={f ? f.is_published : true} />
        Publiée (visible par les membres)
      </label>
      <button type="submit" className={styles.btnPrimary}>{f ? "Enregistrer" : "Ajouter la formation"}</button>
    </form>
  );
}

export default async function AdminFormations({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("formations").select("*").order("sort_order");
  const list = (data ?? []) as F[];

  return (
    <AdminShell title="Formations" active="/admin/formations" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Ajouter une formation</h2>
        <details className={styles.details}>
          <summary>Ouvrir le formulaire</summary>
          <Form />
        </details>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Formations ({list.length})</h2>
        {list.length === 0 && <p className={styles.muted}>Aucune formation pour l’instant.</p>}
        {list.map((f) => (
          <details key={f.id} className={styles.details}>
            <summary>
              <span>{f.title}</span>
              <span className={f.is_published ? styles.on : styles.off}>{f.is_published ? "Publiée" : "Masquée"}</span>
            </summary>
            <Form f={f} />
            <form action={deleteFormation} style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={f.id} />
              <button type="submit" className={styles.btnBad}>Supprimer</button>
            </form>
          </details>
        ))}
      </section>
    </AdminShell>
  );
}
