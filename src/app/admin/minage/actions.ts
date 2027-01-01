"use server";
// Réglages du minage : activation et montant par minage.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

export async function saveMining(fd: FormData) {
  const { supabase } = await requireAdmin();
  const reward = Number(String(fd.get("reward") ?? "").replace(",", ".").trim());
  let type: "ok" | "err" = "ok";
  let msg = "Réglages du minage enregistrés.";

  if (!Number.isFinite(reward) || reward < 0 || reward > 1) {
    type = "err";
    msg = "Montant invalide (entre 0 et 1 $).";
  } else {
    const { error } = await supabase.rpc("admin_save_mining", {
      p_enabled: fd.get("enabled") === "on",
      p_reward: reward,
    });
    if (error) { type = "err"; msg = lisible(error.message); }
  }

  revalidatePath("/admin/minage");
  revalidatePath("/minage");
  redirect(`/admin/minage?${type}=${encodeURIComponent(msg)}`);
}
