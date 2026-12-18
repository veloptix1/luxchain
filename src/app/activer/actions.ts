"use server";
// Actions de la page d'activation. Chaque retour indique clairement succès ou erreur.

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type SubmitResult = { ok: true } | { ok: false; error: string };

// Format accepté pour un hash : préfixe 0x optionnel, puis 16 à 100 caractères alphanumériques
const HASH_RE = /^(0x)?[A-Za-z0-9]{16,100}$/;

export async function submitPayment(currencyId: string, txHash: string, senderAddress: string): Promise<SubmitResult> {
  const sender = senderAddress.trim();
  if (!/^0x[a-fA-F0-9]{40}$/.test(sender)) {
    return { ok: false, error: "Adresse de paiement invalide. Indiquez l’adresse du portefeuille qui a envoyé les USDT." };
  }
  const hash = txHash.trim();

  // Erreur : aucune monnaie choisie
  if (!currencyId) {
    return { ok: false, error: "Choisissez une monnaie avant de valider." };
  }

  // Erreur : hash vide ou mal formé
  if (!HASH_RE.test(hash)) {
    return { ok: false, error: "Hash invalide. Collez le hash complet copié depuis votre portefeuille." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Erreur : session expirée
  if (!user) {
    return { ok: false, error: "Votre session a expiré. Reconnectez-vous." };
  }

  const { error } = await supabase.from("payment_requests").insert({
    user_id: user.id,
    currency_id: currencyId,
    tx_hash: hash,
    sender_address: sender.toLowerCase(),
  });

  if (error) {
    // 23505 : le même hash a déjà été envoyé pour cette devise
    if (error.code === "23505") {
      return { ok: false, error: "Ce hash a déjà été soumis. Vérifiez qu’il s’agit bien de votre paiement." };
    }
    // 42501 : la base refuse l'écriture (droits insuffisants)
    if (error.code === "42501") {
      return { ok: false, error: "Vous n’êtes pas autorisé à envoyer cette demande." };
    }
    // Autre erreur : on ne montre pas le détail technique à l'utilisateur
    console.error("[activation] insertion échouée :", error);
    return { ok: false, error: "Envoi impossible pour le moment. Réessayez dans quelques instants." };
  }

  // Succès : la liste des demandes est mise à jour
  revalidatePath("/activer");
  return { ok: true };
}

// Renvoie l'adresse d'une devise active, uniquement à un membre connecté.
// Elle n'est jamais incluse dans le HTML de la page.
export async function revealAddress(currencyId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("crypto_currencies")
    .select("address")
    .eq("id", currencyId)
    .eq("is_active", true)
    .single();

  const a = (data?.address ?? "").trim();
  return a || null;
}
