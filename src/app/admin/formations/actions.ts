"use server";
// Ajout, modification, suppression des formations et envoi de l'image.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "../shared";

function fin(type: "ok" | "err", msg: string): never {
  revalidatePath("/admin/formations");
  revalidatePath("/formations");
  redirect(`/admin/formations?${type}=${encodeURIComponent(msg)}`);
}

const ext = (name: string) => (name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");

export async function saveFormation(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Formation enregistrée.";
  try {
    const id = String(fd.get("id") ?? "") || null;
    const t = (k: string) => String(fd.get(k) ?? "").trim();
    let image = t("current_image") || null;

    const file = fd.get("image");
    if (file instanceof File && file.size > 0) {
      if (file.size > 3 * 1024 * 1024) throw new Error("Image trop lourde : 3 Mo maximum.");
      if (!file.type.startsWith("image/")) throw new Error("Le fichier doit être une image.");
      const path = `${crypto.randomUUID()}.${ext(file.name)}`;
      const { error: upErr } = await supabase.storage.from("formations").upload(path, file, { contentType: file.type });
      if (upErr) throw new Error("Envoi de l’image impossible.");
      image = supabase.storage.from("formations").getPublicUrl(path).data.publicUrl;
    }

    const { error } = await supabase.rpc("admin_save_formation", {
      p_id: id,
      p_title: t("title"),
      p_description: t("description") || null,
      p_image: image,
      p_resource: t("resource_url") || null,
      p_category: t("category") || null,
      p_duration: t("duration") || null,
      p_order: Number(t("sort_order")) || 0,
      p_published: fd.get("is_published") === "on",
    });
    if (error) throw new Error(error.message);
    msg = id ? "Formation mise à jour." : "Formation ajoutée.";
  } catch (e) {
    type = "err";
    msg = lisible((e as Error).message);
  }
  fin(type, msg);
}

export async function deleteFormation(fd: FormData) {
  const { supabase } = await requireAdmin();
  let type: "ok" | "err" = "ok";
  let msg = "Formation supprimée.";
  const { error } = await supabase.rpc("admin_delete_formation", { p_id: String(fd.get("id")) });
  if (error) { type = "err"; msg = lisible(error.message); }
  fin(type, msg);
}
