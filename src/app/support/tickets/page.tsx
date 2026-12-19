// Mes tickets de support : liste et ouverture d'un nouveau ticket.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Note } from "../../components/InfoPage";
import { openTicket } from "./actions";

type Props = { searchParams: Promise<{ err?: string }> };
type T = { id: string; subject: string; status: string; updated_at: string };

const STATUS: Record<string, string> = { open: "Ouvert", answered: "Répondu", closed: "Fermé" };

export default async function Tickets({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data } = await supabase
    .from("support_tickets").select("id, subject, status, updated_at")
    .eq("user_id", user.id).order("updated_at", { ascending: false }).limit(50);
  const list = (data ?? []) as T[];

  return (
    <InfoPage title="Support" icon="support" eyebrow="Mes tickets">
      {sp.err && <Note>{sp.err}</Note>}
      <Card title="Nouveau ticket">
        <form action={openTicket} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input name="subject" required minLength={3} maxLength={120} placeholder="Sujet (ex. Problème de paiement)"
            style={{ height: 46, borderRadius: 12, border: "1.5px solid #e4e8f0", padding: "0 12px", font: "inherit" }} />
          <textarea name="body" required maxLength={2000} rows={4} placeholder="Décrivez votre problème"
            style={{ borderRadius: 12, border: "1.5px solid #e4e8f0", padding: 12, font: "inherit" }} />
          <button type="submit" style={{ height: 48, borderRadius: 14, border: 0, background: "#0b1b3a", color: "#fff", fontWeight: 800 }}>
            Envoyer
          </button>
        </form>
      </Card>
      <Card title="Mes tickets">
        {list.length === 0 ? <Note>Aucun ticket pour le moment.</Note> : list.map((t) => (
          <Link key={t.id} href={`/support/tickets/${t.id}`}
            style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "10px 0", borderBottom: "1px solid #eef2f7", textDecoration: "none", color: "#0b1b3a", fontWeight: 700 }}>
            <span>{t.subject}</span>
            <span style={{ fontSize: 12, color: "#64748b" }}>{STATUS[t.status] ?? t.status}</span>
          </Link>
        ))}
      </Card>
    </InfoPage>
  );
}
