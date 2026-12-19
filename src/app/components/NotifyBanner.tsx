// Bandeau d'annonce affiché en haut des pages (une seule annonce active, la plus récente).
import { createClient } from "@/lib/supabase/server";
import s from "./notify.module.css";

export default async function NotifyBanner() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("notifications")
    .select("id, title, body, kind")
    .eq("show_banner", true)
    .is("user_id", null)
    .order("created_at", { ascending: false })
    .limit(1);
  const n = data?.[0];
  if (!n) return null;
  return (
    <div className={`${s.banner} ${s[n.kind as "annonce"] ?? s.annonce}`} role="status">
      <span><strong>{n.title}</strong>{n.body ? ` · ${n.body}` : ""}</span>
    </div>
  );
}
