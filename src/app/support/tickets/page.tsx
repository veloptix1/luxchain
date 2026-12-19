// Mes tickets de support : liste et ouverture d'un nouveau ticket. Traduit.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Note } from "../../components/InfoPage";
import { openTicket } from "./actions";

type Props = { searchParams: Promise<{ err?: string }> };
type T = { id: string; subject: string; status: string; updated_at: string };

export default async function Tickets({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const STATUS: Record<string, string> = { open: t("tk.open"), answered: t("tk.answered"), closed: t("tk.closed") };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data } = await supabase
    .from("support_tickets").select("id, subject, status, updated_at")
    .eq("user_id", user.id).order("updated_at", { ascending: false }).limit(50);
  const list = (data ?? []) as T[];

  return (
    <InfoPage title={t("tk.title")} icon="support" eyebrow={t("tk.eyebrow")}>
      {sp.err && <Note>{sp.err}</Note>}
      <Card title={t("tk.new")}>
        <form action={openTicket} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input name="subject" required minLength={3} maxLength={120} placeholder={t("tk.subject_ph")}
            style={{ height: 46, borderRadius: 12, border: "1.5px solid #e4e8f0", padding: "0 12px", font: "inherit", background: "var(--lc-card, #fff)", color: "var(--lc-text, #0f172a)" }} />
          <textarea name="body" required maxLength={2000} rows={4} placeholder={t("tk.body_ph")}
            style={{ borderRadius: 12, border: "1.5px solid #e4e8f0", padding: 12, font: "inherit", background: "var(--lc-card, #fff)", color: "var(--lc-text, #0f172a)" }} />
          <button type="submit" style={{ height: 48, borderRadius: 14, border: 0, background: "#0b1b3a", color: "#fff", fontWeight: 800 }}>
            {t("tk.send")}
          </button>
        </form>
      </Card>
      <Card title={t("tk.mine")}>
        {list.length === 0 ? <Note>{t("tk.none")}</Note> : list.map((tk) => (
          <Link key={tk.id} href={`/support/tickets/${tk.id}`}
            style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "10px 0", borderBottom: "1px solid #eef2f7", textDecoration: "none", color: "var(--lc-title, #0b1b3a)", fontWeight: 700 }}>
            <span>{tk.subject}</span>
            <span style={{ fontSize: 12, color: "#64748b" }}>{STATUS[tk.status] ?? tk.status}</span>
          </Link>
        ))}
      </Card>
    </InfoPage>
  );
}
