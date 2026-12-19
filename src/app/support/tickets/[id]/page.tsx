// Détail d'un ticket : échanges et réponse.
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Note } from "../../../components/InfoPage";
import { replyTicket } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> };
type M = { id: string; body: string; is_admin: boolean; created_at: string };

export default async function Ticket({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: t } = await supabase.from("support_tickets").select("id, subject, status").eq("id", id).maybeSingle();
  if (!t) notFound();
  const { data: msgs } = await supabase
    .from("support_messages").select("id, body, is_admin, created_at")
    .eq("ticket_id", id).order("created_at");

  return (
    <InfoPage title={t.subject} icon="support" eyebrow="Ticket">
      {sp.ok && <Note>{sp.ok}</Note>}
      {sp.err && <Note>{sp.err}</Note>}
      <Card title="Échanges">
        {((msgs ?? []) as M[]).map((m) => (
          <div key={m.id} style={{ padding: 12, borderRadius: 14, marginBottom: 8, background: m.is_admin ? "#fbf4e2" : "#f4f6fa" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#8a6a22" }}>{m.is_admin ? "Support LuxChain" : "Vous"} · {new Date(m.created_at).toLocaleString("fr-FR")}</div>
            <div style={{ fontSize: 14, whiteSpace: "pre-wrap", color: "#0f172a" }}>{m.body}</div>
          </div>
        ))}
      </Card>
      {t.status !== "closed" ? (
        <Card title="Répondre">
          <form action={replyTicket} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input type="hidden" name="id" value={t.id} />
            <textarea name="body" required maxLength={2000} rows={3} style={{ borderRadius: 12, border: "1.5px solid #e4e8f0", padding: 12, font: "inherit" }} />
            <button type="submit" style={{ height: 48, borderRadius: 14, border: 0, background: "#0b1b3a", color: "#fff", fontWeight: 800 }}>Envoyer</button>
          </form>
        </Card>
      ) : <Note>Ce ticket est fermé.</Note>}
    </InfoPage>
  );
}
