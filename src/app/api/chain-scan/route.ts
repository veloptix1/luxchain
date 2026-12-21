// Scanner BSC : enregistre tous les transferts USDT reçus, puis lance le rapprochement. Protégé par CRON_SECRET.
import { createClient } from "@supabase/supabase-js";
import { createPublicClient, http, parseAbiItem, getAddress, formatUnits } from "viem";
import { bsc } from "viem/chains";

export const dynamic = "force-dynamic";

const USDT_BSC = "0x55d398326f99059fF775485246999027B3197955" as const;
const TRANSFER = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");
const CHUNK = BigInt(1000);
const MAX_CHUNKS = 3;

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Non autorisé", { status: 401 });
  }

  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );

  const { data: cur } = await db
    .from("crypto_currencies").select("address")
    .ilike("code", "USDT_BEP20").eq("auto_verify", true).maybeSingle();
  if (!cur?.address) return Response.json({ error: "Devise USDT_BEP20 introuvable" }, { status: 400 });

  const receiver = getAddress(cur.address);
  const client = createPublicClient({
    chain: bsc,
    transport: http(process.env.BSC_RPC_URL || "https://bsc-dataseed.binance.org"),
  });

  const latest = await client.getBlockNumber();
  const { data: st } = await db.from("chain_scan_state").select("last_block")
    .eq("currency_code", "USDT_BEP20").maybeSingle();
  let from = st?.last_block ? BigInt(st.last_block) + BigInt(1) : latest - BigInt(500);

  let chunks = 0;
  let found = 0;
  for (let i = 0; i < MAX_CHUNKS && from <= latest; i++) {
    const to = from + CHUNK - BigInt(1) < latest ? from + CHUNK - BigInt(1) : latest;

    const logs = await client.getLogs({
      address: USDT_BSC, event: TRANSFER, args: { to: receiver }, fromBlock: from, toBlock: to,
    });

    if (logs.length > 0) {
      const times = new Map<bigint, string>();
      for (const b of new Set(logs.map((l) => l.blockNumber!))) {
        const blk = await client.getBlock({ blockNumber: b });
        times.set(b, new Date(Number(blk.timestamp) * 1000).toISOString());
      }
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
      if (error) return Response.json({ error: error.message }, { status: 500 });
      found += rows.length;
    }

    await db.from("chain_scan_state").upsert({
      currency_code: "USDT_BEP20", last_block: Number(to), updated_at: new Date().toISOString(),
    });
    from = to + BigInt(1);
    chunks++;
  }

  await db.rpc("chain_update_confirmations", { p_latest: Number(latest) });
  const { data: settle } = await db.rpc("chain_settle");

  return Response.json({ chunks, transfers_found: found, settle });
}
