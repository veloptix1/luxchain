"use server";
// Récupération du bonus d'objectif réseau. Le résultat est affiché sur la page.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function claimGoal() {
  const supabase = await createClient();
  const { error } = await supabase.rpc("claim_network_goal");

  const query = error
    ? `err=${encodeURIComponent(error.message)}`
    : `ok=${encodeURIComponent("Bonus récupéré et ajouté à votre solde.")}`;

  revalidatePath("/inviter");
  revalidatePath("/dashboard");
  revalidatePath("/historique");
  redirect(`/inviter?${query}`);
}
