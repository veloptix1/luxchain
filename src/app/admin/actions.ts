"use server";
// Toutes les actions de la tour de contrôle.
// Chaque action : vérifie l'admin, exécute, puis renvoie un message de succès ou d'erreur.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, lisible } from "./shared";

type Flash = { type: "ok" | "err"; msg: string };

// Exécute une tâche et transforme le résultat en message lisible
async function attempt(task: () => Promise<void>, okMsg: string): Promise<Flash> {
  try {
    await task();
    return { type: "ok", msg: okMsg };
  } catch (e) {
    return { type: "err", msg: lisible((e as Error).message) };
  }
}

// Rafraîchit les données et redirige avec le message dans l'URL
function go(path: string, f: Flash): never {
  revalidatePath("/admin", "layout");
  revalidatePath("/activer");
  revalidatePath("/dashboard");
  redirect(`${path}?${f.type}=${encodeURIComponent(f.msg)}`);
}

/* ---------- Devises ---------- */

export async function saveCurrency(formData: FormData) {
  const { supabase, userId } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const t = (k: string) => String(formData.get(k) ?? "").trim();

  const row = {
    code: t("code").toUpperCase(),
    name: t("name"),
    network: t("network"),
    address: t("address") || null,
    memo: t("memo") || null,
    explanation: t("explanation") || null,
    sort_order: Number(t("sort_order")) || 0,
    is_active: formData.get("is_active") === "on",
  };

  const f = await attempt(async () => {
    const { error } = id
      ? await supabase.from("crypto_currencies").update(row).eq("id", id)
      : await supabase.from("crypto_currencies").insert(row);
    if (error) throw new Error(error.message);
    // Journalisation de la modification de devise
    await supabase.from("admin_logs").insert({
      admin_id: userId,
      action: id ? "devise_modifiee" : "devise_ajoutee",
      detail: row.code,
    });
  }, id ? "Devise mise à jour." : "Devise ajoutée.");

  go("/admin/devises", f);
}

/* ---------- Paiements ---------- */

export async function approvePayment(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));

  const f = await attempt(async () => {
    const { error } = await supabase.rpc("approve_payment", { p_id: id });
    if (error) throw new Error(error.message);
  }, "Paiement approuvé : le compte est activé.");

  go("/admin", f);
}

export async function rejectPayment(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const note = String(formData.get("note") ?? "").trim() || null;

  const f = await attempt(async () => {
    const { error } = await supabase.rpc("reject_payment", { p_id: id, p_note: note });
    if (error) throw new Error(error.message);
  }, "Paiement refusé.");

  go("/admin", f);
}

/* ---------- Utilisateurs ---------- */

export async function setUserActive(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const active = formData.get("active") === "1";

  const f = await attempt(async () => {
    const { error } = await supabase.rpc("admin_set_user_active", { p_user: id, p_active: active });
    if (error) throw new Error(error.message);
  }, active ? "Compte activé." : "Compte désactivé.");

  go(`/admin/utilisateurs/${encodeURIComponent(id)}`, f);
}

export async function setUserAdmin(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const makeAdmin = formData.get("admin") === "1";

  const f = await attempt(async () => {
    const { error } = await supabase.rpc("admin_set_user_admin", { p_user: id, p_admin: makeAdmin });
    if (error) throw new Error(error.message);
  }, makeAdmin ? "Droits admin accordés." : "Droits admin retirés.");

  go(`/admin/utilisateurs/${encodeURIComponent(id)}`, f);
}

export async function adjustBalance(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const raw = String(formData.get("amount") ?? "").replace(",", ".").trim();
  const amount = Number(raw);
  const reason = String(formData.get("reason") ?? "").trim() || null;

  const f = await attempt(async () => {
    if (!raw || !Number.isFinite(amount) || amount === 0) {
      throw new Error("Montant invalide : entrez un nombre différent de zéro (négatif pour retirer).");
    }
    const { error } = await supabase.rpc("admin_adjust_balance", {
      p_user: id,
      p_amount: amount,
      p_reason: reason,
    });
    if (error) throw new Error(error.message);
  }, "Solde mis à jour.");

  go(`/admin/utilisateurs/${encodeURIComponent(id)}`, f);
}
