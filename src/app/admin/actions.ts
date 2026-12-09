"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Non connecté");
  const { data } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!data?.is_admin) throw new Error("Accès refusé");
  return supabase;
}

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/activer");
  revalidatePath("/dashboard");
}

export async function saveCurrency(formData: FormData) {
  const supabase = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const text = (k: string) => String(formData.get(k) ?? "").trim();

  const row = {
    code: text("code").toUpperCase(),
    name: text("name"),
    network: text("network"),
    address: text("address") || null,
    memo: text("memo") || null,
    explanation: text("explanation") || null,
    sort_order: Number(text("sort_order")) || 0,
    is_active: formData.get("is_active") === "on",
  };

  const { error } = id
    ? await supabase.from("crypto_currencies").update(row).eq("id", id)
    : await supabase.from("crypto_currencies").insert(row);

  if (error) throw new Error(error.message);
  refresh();
}

export async function approvePayment(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("approve_payment", { p_id: String(formData.get("id")) });
  if (error) throw new Error(error.message);
  refresh();
}

export async function rejectPayment(formData: FormData) {
  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("reject_payment", {
    p_id: String(formData.get("id")),
    p_note: String(formData.get("note") ?? "").trim() || null,
  });
  if (error) throw new Error(error.message);
  refresh();
}
