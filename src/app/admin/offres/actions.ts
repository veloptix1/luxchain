"use server";
// Modification des niveaux et des paliers par l'admin.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

function done(type: "ok" | "err", msg: string): never {
  for (const p of ["/admin/offres", "/gagner-plus", "/reseau", "/upgrades", "/dashboard"]) revalidatePath(p);
  redirect(`/admin/offres?${type}=${encodeURIComponent(msg)}`);
}

export async function saveLevel(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Niveau mis à jour.";
  try {
    const rate = Number(String(fd.get("rate") ?? "").replace(",", ".").trim());
    if (!Number.isFinite(rate) || rate < 0) throw new Error("Montant invalide : entrez un nombre positif.");
    const { error } = await supabase.rpc("admin_save_level", {
      p_level: Number(fd.get("level")),
      p_label: String(fd.get("label") ?? "").trim(),
      p_rate: rate,
    });
    if (error) throw new Error(error.message);
  } catch (e) {
    type = "err";
    msg = lisible((e as Error).message);
  }
  done(type, msg);
}

export async function saveTier(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Palier enregistré.";
  try {
    const required = Number(fd.get("required"));
    const bonus = Number(String(fd.get("bonus") ?? "").replace(",", ".").trim());
    const order = Number(fd.get("order") ?? 0);
    if (!Number.isFinite(bonus)) throw new Error("Bonus invalide.");
    const { error } = await supabase.rpc("admin_save_tier", {
      p_old: String(fd.get("old") ?? "").trim() || null,
      p_name: String(fd.get("name") ?? "").trim(),
      p_required: required,
      p_bonus: bonus,
      p_order: Number.isFinite(order) ? order : 0,
    });
    if (error) throw new Error(error.message);
    if (!String(fd.get("old") ?? "").trim()) msg = "Palier ajouté.";
  } catch (e) {
    type = "err";
    msg = lisible((e as Error).message);
  }
  done(type, msg);
}

export async function deleteTier(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Palier supprimé.";
  try {
    const { error } = await supabase.rpc("admin_delete_tier", { p_name: String(fd.get("name")) });
    if (error) throw new Error(error.message);
  } catch (e) {
    type = "err";
    msg = lisible((e as Error).message);
  }
  done(type, msg);
}
