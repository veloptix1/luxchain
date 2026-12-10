"use server";
// Demande de retrait du membre. Les erreurs sont affichées sur la page.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Adresse EVM (0x + 40 hex) ou autre adresse alphanumérique (BTC, SOL, XRP)
const ADDR = /^(0x[a-fA-F0-9]{40}|[A-Za-z0-9]{20,100})$/;

export async function requestWithdrawal(fd: FormData) {
  let type: "ok" | "err" = "ok";
  let msg = "Demande de retrait envoyée. Elle sera traitée par l’administrateur.";

  const amount = Number(String(fd.get("amount") ?? "").replace(",", ".").trim());
  const currency = String(fd.get("currency") ?? "");
  const address = String(fd.get("address") ?? "").trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    type = "err"; msg = "Entrez un montant valide.";
  } else if (!ADDR.test(address)) {
    type = "err"; msg = "Adresse invalide. Vérifiez qu’elle correspond bien au réseau choisi.";
  } else {
    const supabase = await createClient();
    const { error } = await supabase.rpc("request_withdrawal", {
      p_amount: amount,
      p_currency: currency,
      p_address: address,
    });
    if (error) { type = "err"; msg = error.message; }
  }

  revalidatePath("/retrait");
  revalidatePath("/historique");
  revalidatePath("/dashboard");
  redirect(`/retrait?${type}=${encodeURIComponent(msg)}`);
}
