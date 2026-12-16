"use server";
// Modification d'un rang par l'admin.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

const num = (v: FormDataEntryValue | null) => {
  const x = String(v ?? "").replace(",", ".").trim();
  return x === "" ? null : Number(x);
};

export async function saveRank(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Rang enregistré.";
  const { error } = await supabase.rpc("admin_save_rank", {
    p_level: Number(fd.get("level")),
    p_name: String(fd.get("name") ?? ""),
    p_required: num(fd.get("required")),
    p_cost: num(fd.get("cost")),
    p_self: num(fd.get("self")),
    p_parent: num(fd.get("parent")),
    p_bonus: num(fd.get("bonus")) ?? 0,
  });
  if (error) { type = "err"; msg = lisible(error.message); }
  revalidatePath("/upgrades");
  revalidatePath("/dashboard");
  revalidatePath("/admin/rangs");
  redirect(`/admin/rangs?${type}=${encodeURIComponent(msg)}`);
}
