// Scanner BSC : lecture bornée dans le temps, rapprochement toujours lancé.
import { createClient } from "@supabase/supabase-js";
import { createPublicClient, http, fallback, parseAbiItem, getAddress, formatUnits } from "viem";
import { bsc } from "viem/chains";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const USDT_BSC = "0x55d398326f99059fF775485246999027B3197955" as const;
const TRANSFER = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
const CHUNK = BigInt(300);
const MAX_MS = 35000;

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
  const started = Date.now();
  let step = "env";
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) return Response.json({ error: "variables Supabase manquantes", step }, { status: 500 });
    const db = createClient(url, key, { auth: { persistSession: false } });

    step = "devise";
    const { data: cur } = await db.from("crypto_currencies").select("address")
      .ilike("code", "USDT_BEP20").eq("auto_verify", true).maybeSingle();
    if (!cur?.address) return Response.json({ error: "devise USDT_BEP20 introuvable", step }, { status: 400 });
    const receiver = getAddress(cur.address);

    const client = createPublicClient({
      chain: bsc,
      transport: fallback(RPCS.map((u) => http(u, { timeout: 8000 }))),
    });

    let found = 0;
    let scanError: string | null = null;
    let latest = BigInt(0);
    try {
      step = "rpc";
      latest = await client.getBlockNumber();

      step = "curseur";
      const { data: st } = await db.from("chain_scan_state").select("last_block")
        .eq("currency_code", "USDT_BEP20").maybeSingle();
      let from = st?.last_block ? BigInt(st.last_block) + BigInt(1) : latest - BigInt(300);
      if (latest - from > BigInt(3000)) from = latest - BigInt(3000);

      while (from <= latest && Date.now() - started < MAX_MS) {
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
          if (error) throw new Error(error.message);
          found += rows.length;
        }
        step = "curseur-maj";
        await db.from("chain_scan_state").upsert({
          currency_code: "USDT_BEP20", last_block: Number(to), updated_at: new Date().toISOString(),
        });
        from = to + BigInt(1);
      }
    } catch (e) {
      scanError = `${step} : ${(e as Error).message}`;
    }

    // Le rapprochement tourne même si la lecture a été partielle
    step = "confirmations";
    if (latest > BigInt(0)) {
      await db.rpc("chain_update_confirmations", { p_latest: Number(latest) });
    }
    step = "rapprochement";
    const { data: settle, error: sErr } = await db.rpc("chain_settle");
    if (sErr) return Response.json({ error: sErr.message, step, scan_error: scanError }, { status: 500 });

    return Response.json({ transfers_found: found, scan_error: scanError, settle, ms: Date.now() - started });
  } catch (e) {
    return Response.json({ error: (e as Error).message, step }, { status: 500 });
  }
}
