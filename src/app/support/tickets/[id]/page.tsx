// Détail d'un ticket : échanges et réponse. Traduit.
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Note } from "../../../components/InfoPage";
import { replyTicket } from "../actions";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> };
type M = { id: string; body: string; is_admin: boolean; created_at: string };

const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function Ticket({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const nf = DATE_LOCALE[locale] ?? "fr-FR";

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: tk } = await supabase.from("support_tickets").select("id, subject, status").eq("id", id).maybeSingle();
  if (!tk) notFound();
  const { data: msgs } = await supabase
    .from("support_messages").select("id, body, is_admin, created_at")
    .eq("ticket_id", id).order("created_at");

  return (
    <InfoPage title={tk.subject} icon="support" eyebrow={t("tk.ticket")}>
      {sp.ok && <Note>{sp.ok}</Note>}
      {sp.err && <Note>{sp.err}</Note>}
      <Card title={t("tk.exchanges")}>
        {((msgs ?? []) as M[]).map((m) => (
          <div key={m.id} style={{ padding: 12, borderRadius: 14, marginBottom: 8, background: m.is_admin ? "#fbf4e2" : "var(--lc-bg, #f4f6fa)" }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: "#8a6a22" }}>
              {m.is_admin ? t("tk.support") : t("tk.you")} · {new Date(m.created_at).toLocaleString(nf)}
            </div>
            <div style={{ fontSize: 14, whiteSpace: "pre-wrap", color: "#0f172a" }}>{m.body}</div>
          </div>
        ))}
      </Card>
      {tk.status !== "closed" ? (
        <Card title={t("tk.reply")}>
          <form action={replyTicket} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input type="hidden" name="id" value={tk.id} />
            <textarea name="body" required maxLength={2000} rows={3} style={{ borderRadius: 12, border: "1.5px solid #e4e8f0", padding: 12, font: "inherit", background: "var(--lc-card, #fff)", color: "var(--lc-text, #0f172a)" }} />
            <button type="submit" style={{ height: 48, borderRadius: 14, border: 0, background: "#0b1b3a", color: "#fff", fontWeight: 800 }}>{t("tk.send")}</button>
          </form>
        </Card>
      ) : <Note>{t("tk.closed_note")}</Note>}
    </InfoPage>
  );
}
