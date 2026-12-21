"use server";
// Enregistrement des réglages du site par l'admin.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

const KEYS = ["support_email", "support_whatsapp", "support_telegram", "support_horaires", "link_whatsapp_group", "link_telegram_channel"];

export async function saveSettings(formData: FormData) {
  const { supabase } = await requireAdmin();
  let msg = "Réglages enregistrés.";
  let type: "ok" | "err" = "ok";

  try {
    for (const key of KEYS) {
      const value = String(formData.get(key) ?? "").trim();
      if (key === "support_email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        throw new Error("L’adresse e-mail du support n’est pas valide.");
      }
      const { error } = await supabase.rpc("admin_set_setting", { p_key: key, p_value: value });
      if (error) throw new Error(error.message);
    }
  } catch (e) {
    type = "err";
    msg = lisible((e as Error).message);
  }

  revalidatePath("/support");
  redirect(`/admin/reglages?${type}=${encodeURIComponent(msg)}`);
}
