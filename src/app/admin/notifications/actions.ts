"use server";
// Création, modification et suppression des notifications par l'admin.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

function fin(type: "ok" | "err", msg: string): never {
  revalidatePath("/", "layout");
  redirect(`/admin/notifications?${type}=${encodeURIComponent(msg)}`);
}

export async function saveNotification(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Notification enregistrée.";
  const id = String(fd.get("id") ?? "") || null;
  const { error } = await supabase.rpc("admin_save_notification", {
    p_id: id,
    p_title: String(fd.get("title") ?? ""),
    p_body: String(fd.get("body") ?? "").trim() || null,
    p_kind: String(fd.get("kind") ?? "annonce"),
    p_banner: fd.get("show_banner") === "on",
    p_page: fd.get("show_page") === "on",
    p_days: Number(fd.get("days") ?? 0) || 0,
  });
  if (error) { type = "err"; msg = lisible(error.message); }
  fin(type, msg);
}

export async function deleteNotification(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Notification supprimée.";
  const { error } = await supabase.rpc("admin_delete_notification", { p_id: String(fd.get("id")) });
  if (error) { type = "err"; msg = lisible(error.message); }
  fin(type, msg);
}
