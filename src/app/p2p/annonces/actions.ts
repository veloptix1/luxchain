"use server";
// Création et annulation d'annonces P2P.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const n = (v: FormDataEntryValue | null) => Number(String(v ?? "").replace(",", ".").trim());

function back(query: string): never {
  revalidatePath("/p2p");
  revalidatePath("/p2p/annonces");
  revalidatePath("/dashboard");
  redirect(`/p2p/annonces?${query}`);
}

export async function createOffer(fd: FormData) {
  const supabase = await createClient();
  const total = n(fd.get("total"));
  const rate = n(fd.get("rate"));
  const min = n(fd.get("min")) || 1;
  const fiat = String(fd.get("fiat") ?? "USD").trim() || "USD";
  const method = String(fd.get("method") ?? "").trim();

  if (!Number.isFinite(total) || total <= 0) back("err=" + encodeURIComponent("Entrez un montant USDT valide."));
  if (!Number.isFinite(rate) || rate <= 0) back("err=" + encodeURIComponent("Entrez un taux valide."));
  if (!method) back("err=" + encodeURIComponent("Indiquez le moyen de paiement."));

  const { error } = await supabase.rpc("p2p_create_offer", {
    p_total: total, p_rate: rate, p_fiat: fiat, p_method: method, p_min: min,
  });
  if (error) back("err=" + encodeURIComponent(error.message));
  back("ok=" + encodeURIComponent("Annonce publiée. Les USDT sont bloqués jusqu’à la vente ou l’annulation."));
}

export async function cancelOffer(fd: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("p2p_cancel_offer", { p_id: String(fd.get("id")) });
  if (error) back("err=" + encodeURIComponent(error.message));
  back("ok=" + encodeURIComponent("Annonce annulée. Le restant a été rendu à votre solde."));
}
