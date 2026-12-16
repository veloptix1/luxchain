"use server";
// Minage : une fois par jour. Le montant gagné n'est jamais renvoyé au membre.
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
