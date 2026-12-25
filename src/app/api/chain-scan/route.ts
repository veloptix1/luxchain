// Scanner BSC : enregistre les transferts USDT reçus, met à jour les confirmations, lance le rapprochement.
// Protégé par CRON_SECRET. Renvoie l'étape et le message exact en cas d'erreur.
import { createClient } from "@supabase/supabase-js";
import { createPublicClient, http, fallback, parseAbiItem, getAddress, formatUnits } from "viem";
import { bsc } from "viem/chains";

export const dynamic = "force-dynamic";

const USDT_BSC = "0x55d398326f99059fF775485246999027B3197955" as const;
const TRANSFER = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
const CHUNK = BigInt(1000);
const MAX_CHUNKS = 3;

const RPCS = [
  process.env.BSC_RPC_URL,
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed.binance.org",
  "https://bsc-rpc.publicnode.com",
].filter(Boolean) as string[];

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return Response.json({ error: "Non autorisé" }, { status: 401 });
  }

  let step = "env";
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      return Response.json({ error: "NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquante", step }, { status: 500 });
    }
    const db = createClient(url, key, { auth: { persistSession: false } });

    step = "devise";
    const { data: cur, error: curErr } = await db
      .from("crypto_currencies").select("address")
      .ilike("code", "USDT_BEP20").eq("auto_verify", true).maybeSingle();
    if (curErr) return Response.json({ error: curErr.message, step }, { status: 500 });
    if (!cur?.address) return Response.json({ error: "Devise USDT_BEP20 introuvable ou auto_verify faux", step }, { status: 400 });
    const receiver = getAddress(cur.address);

    step = "rpc";
    const client = createPublicClient({
      chain: bsc,
      transport: fallback(RPCS.map((u) => http(u, { timeout: 10000 }))),
    });
    const latest = await client.getBlockNumber();

    step = "curseur";
    const { data: st, error: stErr } = await db.from("chain_scan_state")
      .select("last_block").eq("currency_code", "USDT_BEP20").maybeSingle();
    if (stErr) return Response.json({ error: stErr.message, step }, { status: 500 });
    let from = st?.last_block ? BigInt(st.last_block) + BigInt(1) : latest - BigInt(500);

    let chunks = 0;
    let found = 0;
    for (let i = 0; i < MAX_CHUNKS && from <= latest; i++) {
      const to = from + CHUNK - BigInt(1) < latest ? from + CHUNK - BigInt(1) : latest;

      step = "logs";
      const logs = await client.getLogs({
        address: USDT_BSC, event: TRANSFER, args: { to: receiver }, fromBlock: from, toBlock: to,
      });

      if (logs.length > 0) {
        step = "horodatage";
        const times = new Map<bigint, string>();
        for (const b of new Set(logs.map((l) => l.blockNumber!))) {
          const blk = await client.getBlock({ blockNumber: b });
          times.set(b, new Date(Number(blk.timestamp) * 1000).toISOString());
        }

        step = "enregistrement";
        const rows = logs.map((l) => ({
          tx_hash: l.transactionHash!,
          log_index: Number(l.logIndex),
          from_addr: String(l.args.from).toLowerCase(),
          to_addr: receiver.toLowerCase(),
          value: formatUnits(l.args.value!, 18),
          block_number: Number(l.blockNumber),
          block_time: times.get(l.blockNumber!) ?? null,
          confirmations: Number(latest - l.blockNumber!) + 1,
        }));
        const { error } = await db.from("chain_transfers")
          .upsert(rows, { onConflict: "tx_hash,log_index", ignoreDuplicates: true });
        if (error) return Response.json({ error: error.message, step }, { status: 500 });
        found += rows.length;
      }

      step = "curseur-maj";
      const { error: upErr } = await db.from("chain_scan_state").upsert({
        currency_code: "USDT_BEP20", last_block: Number(to), updated_at: new Date().toISOString(),
      });
      if (upErr) return Response.json({ error: upErr.message, step }, { status: 500 });

      from = to + BigInt(1);
      chunks++;
    }

    step = "confirmations";
    const { error: cErr } = await db.rpc("chain_update_confirmations", { p_latest: Number(latest) });
    if (cErr) return Response.json({ error: cErr.message, step }, { status: 500 });

    step = "rapprochement";
    const { data: settle, error: sErr } = await db.rpc("chain_settle");
    if (sErr) return Response.json({ error: sErr.message, step }, { status: 500 });

    return Response.json({ chunks, transfers_found: found, settle });
  } catch (e) {
    return Response.json({ error: (e as Error).message, step }, { status: 500 });
  }
}
