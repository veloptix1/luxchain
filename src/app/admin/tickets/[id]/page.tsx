// Un ticket côté admin : échanges, réponse, statut.
import { notFound } from "next/navigation";
import AdminShell from "../../AdminShell";
import styles from "../../control.module.css";
import { requireAdmin } from "../../shared";
import { adminReply, adminStatus } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> };

export default async function AdminTicket({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const { supabase } = await requireAdmin();
  const { data: t } = await supabase.from("support_tickets").select("id, subject, status").eq("id", id).maybeSingle();
  if (!t) notFound();
  const { data: msgs } = await supabase
    .from("support_messages").select("id, body, is_admin, created_at").eq("ticket_id", id).order("created_at");

  return (
    <AdminShell title={t.subject} active="/admin/tickets" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Échanges</h2>
        {(msgs ?? []).map((m: any) => (
          <div key={m.id} className={styles.log}>
            <span className={styles.logAction}>{m.is_admin ? "Support" : "Membre"} · {new Date(m.created_at).toLocaleString("fr-FR")}</span>
            <span style={{ whiteSpace: "pre-wrap" }}>{m.body}</span>
          </div>
        ))}
      </section>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Répondre</h2>
        <form action={adminReply} className={styles.stack}>
          <input type="hidden" name="id" value={t.id} />
          <textarea className={styles.input} name="body" rows={4} required maxLength={2000} />
          <button type="submit" className={styles.btnPrimary}>Envoyer la réponse</button>
        </form>
      </section>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Statut</h2>
        <form action={adminStatus} className={styles.stack}>
          <input type="hidden" name="id" value={t.id} />
          <select name="status" defaultValue={t.status} className={styles.input}>
            <option value="open">Ouvert</option>
            <option value="answered">Répondu</option>
            <option value="closed">Fermé</option>
          </select>
          <button type="submit" className={styles.btnPrimary}>Mettre à jour</button>
        </form>
      </section>
    </AdminShell>
  );
}
