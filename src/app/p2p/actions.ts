"use server";
// Actions du marché P2P : acheter une part d'annonce.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function buyFromOffer(fd: FormData) {
  const supabase = await createClient();
  const offer = String(fd.get("offer") ?? "");
  const amount = Number(String(fd.get("amount") ?? "").replace(",", ".").trim());

  let query = "ok=" + encodeURIComponent("Achat réservé. Effectuez le paiement avant l’expiration du délai.");
  if (!Number.isFinite(amount) || amount <= 0) {
    query = "err=" + encodeURIComponent("Entrez un montant valide.");
  } else {
    const { data, error } = await supabase.rpc("p2p_buy", { p_offer: offer, p_amount: amount });
    if (error) query = "err=" + encodeURIComponent(error.message);
    else if (data) query = "ok=" + encodeURIComponent("Achat réservé. Effectuez le paiement avant l’expiration du délai.");
  }
  revalidatePath("/p2p");
  redirect(`/p2p?${query}`);
}
