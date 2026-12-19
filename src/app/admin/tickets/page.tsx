// Liste de tous les tickets de support.
import Link from "next/link";
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin } from "../shared";

const STATUS: Record<string, string> = { open: "Ouvert", answered: "Répondu", closed: "Fermé" };

export default async function AdminTickets() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("support_tickets")
    .select("id, subject, status, updated_at, profiles(full_name)")
    .order("updated_at", { ascending: false })
    .limit(200);
  const list = (data ?? []) as any[];

  return (
    <AdminShell title="Support" active="/admin/tickets">
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Tickets ({list.length})</h2>
        {list.length === 0 && <p className={styles.muted}>Aucun ticket.</p>}
        {list.map((t) => {
          const prof = Array.isArray(t.profiles) ? t.profiles[0] : t.profiles;
          return (
            <Link key={t.id} href={`/admin/tickets/${t.id}`} className={styles.userRow}>
              <span className={styles.userInfo}>
                <span className={styles.userName}>{t.subject}</span>
                <span className={styles.muted}>{prof?.full_name ?? "Membre"}</span>
              </span>
              <span className={styles.pill}>{STATUS[t.status] ?? t.status}</span>
            </Link>
          );
        })}
      </section>
    </AdminShell>
  );
}
