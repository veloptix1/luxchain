// Outils partagés par toutes les pages et actions admin.
// Ce fichier n'est pas une action serveur : il peut donc exporter des fonctions synchrones.
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type UserRow = {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  is_admin: boolean;
  balance: number | string | null;
  direct_referrals_count: number | null;
  current_tier: string | null;
  referral_code: string | null;
  created_at: string;
};

// Vérifie la session et le rôle admin. Redirige sinon (connexion ou 403).
export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  if (!data?.is_admin) redirect("/acces-refuse");

  return { supabase, userId: user.id };
}

// Traduit les erreurs techniques en messages lisibles par l'admin
export function lisible(message: string): string {
  if (message.includes("Accès refusé")) return "Accès refusé : ce compte n’est pas administrateur.";
  if (message.includes("déjà traitée")) return "Cette demande a déjà été traitée.";
  if (message.includes("crypto_currencies")) return "Cette devise existe déjà (même code).";
  if (message.includes("commissions_")) return "Ce gain a déjà été versé pour ce compte.";
  if (message.includes("payment_requests")) return "Cette demande de paiement existe déjà.";
  if (message.includes("Non connecté")) return "Session expirée. Reconnectez-vous.";
  return message || "Erreur inconnue.";
}

// Format monétaire français, deux décimales
export function money(v: number | string | null | undefined): string {
  return Number(v ?? 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Lien vers l'explorateur de blockchain selon le réseau
export function explorer(network: string, hash: string): string | null {
  const n = network.toLowerCase();
  const h = encodeURIComponent(hash);
  if (n.includes("bnb") || n.includes("bsc")) return `https://bscscan.com/tx/${h}`;
  if (n.includes("ethereum")) return `https://etherscan.io/tx/${h}`;
  if (n.includes("bitcoin")) return `https://mempool.space/tx/${h}`;
  if (n.includes("solana")) return `https://solscan.io/tx/${h}`;
  if (n.includes("xrp")) return `https://xrpscan.com/tx/${h}`;
  return null;
}
