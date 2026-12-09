"use server";
// Actions de l'administrateur. Chaque action renvoie un message de succès ou d'erreur sur /admin.

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// Traduit les erreurs techniques en messages lisibles par l'admin
function lisible(message: string): string {
  if (message.includes("Accès refusé")) return "Accès refusé : ce compte n’est pas administrateur.";
  if (message.includes("déjà traitée")) return "Cette demande a déjà été traitée.";
  if (message.includes("duplicate") || message.includes("unique")) return "Cette devise existe déjà (même code).";
  if (message.includes("Non connecté")) return "Session expirée. Reconnectez-vous.";
  return "Une erreur est survenue. Réessayez.";
}

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/activer");
  revalidatePath("/dashboard");
}

// Redirige vers /admin avec un message de succès (ok) ou d'erreur (err)
function retour(type: "ok" | "err", message: string): never {
  redirect(`/admin?${type}=${encodeURIComponent(message)}`);
}

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Non connecté");
  const { data } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!data?.is_admin) throw new Error("Accès refusé");
  return supabase;
}

export async function saveCurrency(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  let succes = id ? "Devise mise à jour." : "Devise ajoutée.";

  try {
    const supabase = await requireAdmin();
    const texte = (k: string) => String(formData.get(k) ?? "").trim();

    const row = {
      code: texte("code").toUpperCase(),
      name: texte("name"),
      network: texte("network"),
      address: texte("address") || null,
      memo: texte("memo") || null,
      explanation: texte("explanation") || null,
      sort_order: Number(texte("sort_order")) || 0,
      is_active: formData.get("is_active") === "on",
    };

    const { error } = id
      ? await supabase.from("crypto_currencies").update(row).eq("id", id)
      : await supabase.from("crypto_currencies").insert(row);

    if (error) throw new Error(error.message);
  } catch (e) {
    retour("err", lisible((e as Error).message));
  }

  refresh();
  retour("ok", succes);
}

export async function approvePayment(formData: FormData) {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.rpc("approve_payment", { p_id: String(formData.get("id")) });
    if (error) throw new Error(error.message);
  } catch (e) {
    retour("err", lisible((e as Error).message));
  }

  refresh();
  retour("ok", "Paiement approuvé : le compte est activé.");
}

export async function rejectPayment(formData: FormData) {
  try {
    const supabase = await requireAdmin();
    const { error } = await supabase.rpc("reject_payment", {
      p_id: String(formData.get("id")),
      p_note: String(formData.get("note") ?? "").trim() || null,
    });
    if (error) throw new Error(error.message);
  } catch (e) {
    retour("err", lisible((e as Error).message));
  }

  refresh();
  retour("ok", "Paiement refusé.");
}
