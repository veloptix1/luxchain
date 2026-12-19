"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function openTicket(fd: FormData) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("support_open_ticket", {
    p_subject: String(fd.get("subject") ?? ""),
    p_body: String(fd.get("body") ?? ""),
  });
  revalidatePath("/support/tickets");
  if (error || !data) redirect(`/support/tickets?err=${encodeURIComponent(error?.message ?? "Ouverture impossible.")}`);
  redirect(`/support/tickets/${data}?ok=${encodeURIComponent("Ticket envoyé. Le support vous répondra ici.")}`);
}

export async function replyTicket(fd: FormData) {
  const supabase = await createClient();
  const id = String(fd.get("id"));
  const { error } = await supabase.rpc("support_reply", { p_ticket: id, p_body: String(fd.get("body") ?? "") });
  revalidatePath(`/support/tickets/${id}`);
  if (error) redirect(`/support/tickets/${id}?err=${encodeURIComponent(error.message)}`);
  redirect(`/support/tickets/${id}?ok=${encodeURIComponent("Message envoyé.")}`);
}
