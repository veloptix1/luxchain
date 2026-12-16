"use server";
// Actions sur une transaction P2P : payer, libérer, annuler, litige.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function back(query: string): never {
  revalidatePath("/p2p/transactions");
  revalidatePath("/p2p");
  revalidatePath("/dashboard");
  redirect(`/p2p/transactions?${query}`);
}

async function run(fn: string, args: Record<string, unknown>, okMsg: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  if (error) back("err=" + encodeURIComponent(error.message));
  back("ok=" + encodeURIComponent(okMsg));
}

export async function markPaid(fd: FormData) {
  await run("p2p_mark_paid", {
    p_trade: String(fd.get("id")),
    p_proof: String(fd.get("proof") ?? "").trim(),
  }, "Paiement déclaré. Le vendeur va vérifier et libérer les USDT.");
}

export async function release(fd: FormData) {
  await run("p2p_release", { p_trade: String(fd.get("id")) },
    "USDT libérés vers l’acheteur. Transaction terminée.");
}

export async function cancelTrade(fd: FormData) {
  await run("p2p_cancel_trade", { p_trade: String(fd.get("id")) },
    "Transaction annulée.");
}

export async function openDispute(fd: FormData) {
  await run("p2p_open_dispute", {
    p_trade: String(fd.get("id")),
    p_reason: String(fd.get("reason") ?? "").trim(),
  }, "Litige ouvert. L’administrateur va examiner la transaction.");
}
