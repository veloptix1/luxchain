// Page Notifications : lecture seule côté serveur. Le marquage comme lu se fait dans le navigateur.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Note } from "../components/InfoPage";
import MarkRead from "./MarkRead";
import s from "../components/notify.module.css";

const LABEL: Record<string, string> = { annonce: "Annonce", info: "Information", succes: "Succès", alerte: "Alerte" };

type N = { id: string; title: string; body: string | null; kind: string; created_at: string };

export default async function Notifications() {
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
    <InfoPage title="Notifications" icon="bell" eyebrow="Messages de LuxChain">
      <MarkRead />
      {failed && <Note>Les notifications ne peuvent pas être chargées pour le moment. Réessayez dans un instant.</Note>}
      {!failed && list.length === 0 && <Note>Aucune notification pour le moment.</Note>}
      {list.map((n) => (
        <article key={n.id} className={`${s.card} ${s[n.kind as "annonce"] ?? s.annonce}`}>
          <span className={s.date}>{LABEL[n.kind] ?? n.kind} · {new Date(n.created_at).toLocaleDateString("fr-FR")}</span>
          <span className={s.cardTitle}>{n.title}</span>
          {n.body && <span className={s.cardBody}>{n.body}</span>}
        </article>
      ))}
    </InfoPage>
  );
}
