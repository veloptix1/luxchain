"use server";
// Traitement des retraits et réglages (minimum, frais) par l'admin.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

function fin(type: "ok" | "err", msg: string): never {
  revalidatePath("/admin/retraits");
  revalidatePath("/retrait");
  revalidatePath("/historique");
  redirect(`/admin/retraits?${type}=${encodeURIComponent(msg)}`);
}

export async function approveWithdrawal(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Retrait marqué comme payé.";
  const { error } = await supabase.rpc("admin_approve_withdrawal", {
    p_id: String(fd.get("id")),
    p_tx: String(fd.get("tx") ?? "").trim(),
  });
  if (error) { type = "err"; msg = lisible(error.message); }
  fin(type, msg);
}

export async function rejectWithdrawal(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Retrait refusé. Le montant a été rendu au membre.";
  const { error } = await supabase.rpc("admin_reject_withdrawal", {
    p_id: String(fd.get("id")),
    p_note: String(fd.get("note") ?? "").trim() || null,
  });
  if (error) { type = "err"; msg = lisible(error.message); }
  fin(type, msg);
}

export async function saveWithdrawSettings(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Réglages des retraits enregistrés.";
  const min = Number(String(fd.get("min") ?? "").replace(",", "."));
  const fee = Number(String(fd.get("fee") ?? "").replace(",", "."));
  const { error } = await supabase.rpc("admin_save_withdraw_settings", { p_min: min, p_fee: fee });
  if (error) { type = "err"; msg = lisible(error.message); }
  fin(type, msg);
}
