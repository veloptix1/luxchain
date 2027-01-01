"use server";
// Admin : sauvegarde d'un palier de boost.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../../shared";

export async function savePlan(fd: FormData) {
  const { supabase } = await requireAdmin();

  const idRaw = String(fd.get("id") ?? "").trim();
  const id = idRaw === "" ? null : Number(idRaw);
  const minUsd = Number(String(fd.get("min_usd") ?? "").replace(",", "."));
  const maxRaw = String(fd.get("max_usd") ?? "").trim();
  const maxUsd = maxRaw === "" ? null : Number(maxRaw.replace(",", "."));
  const dailyRate = Number(String(fd.get("daily_rate") ?? "").replace(",", "."));
  const duration = Number(fd.get("duration_days") ?? 63);
  const sortOrder = Number(fd.get("sort_order") ?? 0);
  const enabled = fd.get("enabled") === "on";

  let type: "ok" | "err" = "ok";
  let msg = "Palier enregistré.";

  const invalid =
    !Number.isFinite(minUsd) || minUsd < 0 ||
    (maxUsd !== null && (!Number.isFinite(maxUsd) || maxUsd < minUsd)) ||
    !Number.isFinite(dailyRate) || dailyRate <= 0 || dailyRate > 1 ||
    !Number.isFinite(duration) || duration <= 0;

  if (invalid) {
    type = "err";
    msg = "Valeurs invalides. Vérifiez min, max, taux (0–1) et durée.";
  } else {
    const { error } = await supabase.rpc("admin_save_mining_boost_plan", {
      p_id: id,
      p_min_usd: minUsd,
      p_max_usd: maxUsd,
      p_daily_rate: dailyRate,
      p_duration_days: duration,
      p_enabled: enabled,
      p_sort_order: sortOrder,
    });
    if (error) { type = "err"; msg = lisible(error.message); }
  }

  revalidatePath("/admin/minage/boosts");
  revalidatePath("/minage");
  redirect(`/admin/minage/boosts?${type}=${encodeURIComponent(msg)}`);
}
