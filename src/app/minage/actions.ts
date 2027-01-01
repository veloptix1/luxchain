"use server";
// Minage + boosts : souscription et récupération des gains.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function mine() {
  const supabase = await createClient();
  const { error } = await supabase.rpc("mine_today");

  revalidatePath("/minage");
  revalidatePath("/dashboard");
  revalidatePath("/historique");

  const query = error
    ? `err=${encodeURIComponent(error.message)}`
    : `ok=${encodeURIComponent("Minage effectué. Revenez demain pour miner à nouveau.")}`;
  redirect(`/minage?${query}`);
}

export async function subscribeBoost(fd: FormData) {
  const supabase = await createClient();
  const amount = Number(String(fd.get("amount") ?? "").replace(",", ".").trim());

  revalidatePath("/minage");
  revalidatePath("/dashboard");

  if (!Number.isFinite(amount) || amount <= 0) {
    redirect(`/minage?err=${encodeURIComponent("Montant invalide.")}`);
  }

  const { error } = await supabase.rpc("subscribe_mining_boost", { p_amount: amount });

  const query = error
    ? `err=${encodeURIComponent(error.message)}`
    : `ok=${encodeURIComponent("Boost activé. Vos gains seront récupérables chaque jour ouvré.")}`;
  redirect(`/minage?${query}`);
}

export async function claimBoosts() {
  const supabase = await createClient();
  const { error } = await supabase.rpc("claim_mining_boost_payouts");

  revalidatePath("/minage");
  revalidatePath("/dashboard");
  revalidatePath("/historique");

  const query = error
    ? `err=${encodeURIComponent(error.message)}`
    : `ok=${encodeURIComponent("Gains du boost récupérés sur votre solde.")}`;
  redirect(`/minage?${query}`);
}
