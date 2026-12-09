"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type SubmitResult = { ok: true } | { ok: false; error: string };

export async function submitPayment(currencyId: string, txHash: string): Promise<SubmitResult> {
  const hash = txHash.trim();

  if (!currencyId) return { ok: false, error: "Choisissez une monnaie." };
  if (!/^[A-Za-z0-9]{16,100}$/.test(hash.replace(/^0x/i, "0x"))) {
    return { ok: false, error: "Hash invalide. Collez le hash complet copié depuis votre portefeuille." };
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Session expirée. Reconnectez-vous." };

  const { error } = await supabase.from("payment_requests").insert({
    user_id: user.id,
    currency_id: currencyId,
    tx_hash: hash,
  });

  if (error) {
    if (error.code === "23505") return { ok: false, error: "Ce hash a déjà été soumis." };
    return { ok: false, error: "Envoi impossible pour le moment. Réessayez." };
  }

  revalidatePath("/activer");
  return { ok: true };
}
