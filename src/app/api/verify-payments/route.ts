// Vérifie les paiements en attente sur la blockchain et active les comptes. Appelée par Vercel Cron.
import { createClient } from "@supabase/supabase-js";
import { findUsdtTx } from "@/lib/chain";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Non autorisé", { status: 401 });
  }

  const price = Number(process.env.ACTIVATION_PRICE_USD ?? 5);
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  const { data: rows, error } = await db
    .from("payment_requests")
    .select("id, tx_hash, sender_address, crypto_currencies!inner(address, auto_verify)")
    .eq("status", "pending")
    .eq("crypto_currencies.auto_verify", true)
    .limit(50);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  let approved = 0;
  for (const r of rows ?? []) {
    const cur: any = Array.isArray(r.crypto_currencies) ? r.crypto_currencies[0] : r.crypto_currencies;
    if (!cur?.address) continue;

    let tx = null;
    try {
      tx = await findUsdtTx(cur.address, r.tx_hash);
    } catch {
      continue; // API indisponible : la demande reste en attente
    }
    if (!tx) continue; // transaction introuvable : reste en attente

    const amount = Number(tx.value) / 10 ** tx.decimals;
    if (!r.sender_address || r.sender_address.toLowerCase() !== tx.from) continue; // expéditeur différent : reste en attente
    const { data: ok } = await db.rpc("auto_approve_payment", {
      p_id: r.id,
      p_amount: amount,
      p_confirmations: tx.confirmations,
      p_min: price,
      p_from: tx.from,
    });
    if (ok) approved++;
  }

  return Response.json({ checked: rows?.length ?? 0, approved });
}
