"use server";
// Photo de profil : envoi, remplacement, suppression. Vérifie le type et la taille côté serveur.
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX = 2 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function uploadAvatar(fd: FormData): Promise<{ ok: boolean; error?: string }> {
  const file = fd.get("avatar");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choisissez une image." };
  if (!TYPES.includes(file.type)) return { ok: false, error: "Format accepté : JPG, PNG ou WebP." };
  if (file.size > MAX) return { ok: false, error: "Image trop lourde : 2 Mo maximum." };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée. Reconnectez-vous." };

  // Supprime l'ancienne photo, quelle que soit son extension
  const { data: old } = await supabase.storage.from("avatars").list(user.id);
  if (old?.length) {
    await supabase.storage.from("avatars").remove(old.map((f) => `${user.id}/${f.name}`));
  }

  const path = `${user.id}/${crypto.randomUUID()}.${EXT[file.type]}`;
  const { error: upErr } = await supabase.storage.from("avatars").upload(path, file, { contentType: file.type });
  if (upErr) return { ok: false, error: "Envoi impossible. Réessayez." };

  const url = supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
  const { error: dbErr } = await supabase.from("profiles").update({ avatar_url: url }).eq("id", user.id);
  if (dbErr) return { ok: false, error: "Photo envoyée, mais enregistrement impossible." };

  revalidatePath("/profil");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function removeAvatar(): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée." };

  const { data: old } = await supabase.storage.from("avatars").list(user.id);
  if (old?.length) await supabase.storage.from("avatars").remove(old.map((f) => `${user.id}/${f.name}`));
  await supabase.from("profiles").update({ avatar_url: null }).eq("id", user.id);

  revalidatePath("/profil");
  revalidatePath("/dashboard");
  return { ok: true };
}
