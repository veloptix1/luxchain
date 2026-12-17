// Gestion des notifications : bandeau, page, type (couleur) et durée d'affichage.
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";
import { saveNotification, deleteNotification } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type N = {
  id: string; title: string; body: string | null; kind: string;
  show_banner: boolean; show_page: boolean; ends_at: string | null;
};

function Form({ n }: { n?: N }) {
  return (
    <form action={saveNotification} className={styles.stack}>
      {n && <input type="hidden" name="id" value={n.id} />}
      <label className={styles.field}>Titre
        <input className={styles.input} name="title" defaultValue={n?.title ?? ""} required />
      </label>
      <label className={styles.field}>Message
        <textarea className={styles.input} name="body" rows={3} defaultValue={n?.body ?? ""} />
      </label>
      <label className={styles.field}>Type
        <select className={styles.input} name="kind" defaultValue={n?.kind ?? "annonce"}>
          <option value="annonce">Annonce (or)</option>
          <option value="info">Information (bleu)</option>
          <option value="succes">Succès (vert)</option>
          <option value="alerte">Alerte (rouge)</option>
        </select>
      </label>
      <label className={styles.field}>Durée d’affichage (jours, 0 = sans fin)
        <input className={styles.input} name="days" type="number" min={0} defaultValue={0} />
      </label>
      <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <input type="checkbox" name="show_banner" defaultChecked={n ? n.show_banner : true} />
        Afficher en bandeau (haut de toutes les pages)
      </label>
      <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <input type="checkbox" name="show_page" defaultChecked={n ? n.show_page : true} />
        Afficher dans la page Notifications
      </label>
      <button type="submit" className={styles.btnPrimary}>{n ? "Enregistrer" : "Publier"}</button>
    </form>
  );
}

export default async function AdminNotifications({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false });
  const list = (data ?? []) as N[];

  return (
    <AdminShell title="Notifications" active="/admin/notifications" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Nouvelle notification</h2>
        <Form />
      </section>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Publiées ({list.length})</h2>
        {list.map((n) => (
          <details key={n.id} className={styles.details}>
            <summary><span>{n.title}</span><span className={styles.muted}>{n.kind}</span></summary>
            <Form n={n} />
            <form action={deleteNotification} style={{ marginTop: 10 }}>
              <input type="hidden" name="id" value={n.id} />
              <button type="submit" className={styles.btnBad}>Supprimer</button>
            </form>
          </details>
        ))}
      </section>
    </AdminShell>
  );
}
