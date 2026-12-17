// Page Notifications : toutes les annonces visibles par le membre.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Note } from "../components/InfoPage";
import s from "../components/notify.module.css";

const LABEL: Record<string, string> = { annonce: "Annonce", info: "Information", succes: "Succès", alerte: "Alerte" };

export default async function Notifications() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data } = await supabase
    .from("notifications")
    .select("id, title, body, kind, created_at")
    .eq("show_page", true)
    .order("created_at", { ascending: false })
    .limit(100);
  const list = data ?? [];
  // Marquage comme lu : ne bloque pas l’affichage si la fonction manque
  try { await supabase.rpc("mark_notifications_read"); } catch {}

  return (
    <InfoPage title="Notifications" icon="bell" eyebrow="Messages de LuxChain">
      {list.length === 0 && <Note>Aucune notification pour le moment.</Note>}
      {list.map((n: any) => (
        <article key={n.id} className={`${s.card} ${s[n.kind as "annonce"] ?? s.annonce}`}>
          <span className={s.date}>{LABEL[n.kind] ?? n.kind} · {new Date(n.created_at).toLocaleDateString("fr-FR")}</span>
          <span className={s.cardTitle}>{n.title}</span>
          {n.body && <span className={s.cardBody}>{n.body}</span>}
        </article>
      ))}
    </InfoPage>
  );
}
