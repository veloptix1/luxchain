"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

export async function adminReply(fd: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(fd.get("id"));
  const { error } = await supabase.rpc("support_reply", { p_ticket: id, p_body: String(fd.get("body") ?? "") });
  revalidatePath(`/admin/tickets/${id}`);
  if (error) redirect(`/admin/tickets/${id}?err=${encodeURIComponent(lisible(error.message))}`);
  redirect(`/admin/tickets/${id}?ok=${encodeURIComponent("Réponse envoyée.")}`);
}

export async function adminStatus(fd: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(fd.get("id"));
  const { error } = await supabase.rpc("admin_set_ticket_status", { p_ticket: id, p_status: String(fd.get("status")) });
  revalidatePath(`/admin/tickets/${id}`);
  revalidatePath("/admin/tickets");
  if (error) redirect(`/admin/tickets/${id}?err=${encodeURIComponent(lisible(error.message))}`);
  redirect(`/admin/tickets/${id}?ok=${encodeURIComponent("Statut mis à jour.")}`);
}
