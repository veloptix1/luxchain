// Notifications : annonces générales et notifications personnelles. Traduit, compatible mode sombre.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Note } from "../components/InfoPage";
import MarkRead from "./MarkRead";
import s from "../components/notify.module.css";

const LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

type N = { id: string; title: string; body: string | null; kind: string; created_at: string };

export default async function Notifications() {
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const nf = LOCALE[locale] ?? "fr-FR";
  const LABEL: Record<string, string> = {
    annonce: t("notif.annonce"), info: t("notif.info"), succes: t("notif.succes"), alerte: t("notif.alerte"),
  };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  let list: N[] = [];
  let failed = false;
  try {
    const { data, error } = await supabase
      .from("notifications")
      .select("id, title, body, kind, created_at")
      .eq("show_page", true)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) failed = true;
    list = (data ?? []) as N[];
  } catch {
    failed = true;
  }

  return (
    <InfoPage title={t("notif.title")} icon="bell" eyebrow={t("notif.eyebrow")}>
      <MarkRead />
      {failed && <Note>{t("notif.failed")}</Note>}
      {!failed && list.length === 0 && <Note>{t("notif.empty")}</Note>}
      {list.map((n) => (
        <article key={n.id} className={`${s.card} ${s[n.kind as "annonce"] ?? s.annonce}`}>
          <span className={s.date}>{LABEL[n.kind] ?? n.kind} · {new Date(n.created_at).toLocaleDateString(nf)}</span>
          <span className={s.cardTitle}>{n.title}</span>
          {n.body && <span className={s.cardBody}>{n.body}</span>}
        </article>
      ))}
    </InfoPage>
  );
}
