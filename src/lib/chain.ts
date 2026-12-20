// Lecture seule de BNB Smart Chain. Essaie d'abord le RPC (sans clé d'API), puis BscScan en repli.
import { createPublicClient, http, parseAbiItem, pad, getAddress } from "viem";
import { bsc } from "viem/chains";

const USDT_BSC = "0x55d398326f99059fF775485246999027B3197955" as const;
const TRANSFER = parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)");

export type FoundTx = { value: string; decimals: number; confirmations: number; from: string };

const rpcUrl = process.env.BSC_RPC_URL || "https://bsc-dataseed.binance.org";

async function viaRpc(receiver: string, hash: string): Promise<FoundTx | null> {
  const client = createPublicClient({ chain: bsc, transport: http(rpcUrl) });
  const receipt = await client.getTransactionReceipt({ hash: hash as `0x${string}` }).catch(() => null);
  if (!receipt || receipt.status !== "success") return null;

  const latest = await client.getBlockNumber();
  const logs = await client.getLogs({
    address: USDT_BSC,
    event: TRANSFER,
    args: { to: getAddress(receiver) },
    fromBlock: receipt.blockNumber,
    toBlock: receipt.blockNumber,
  });
  const log = logs.find((l) => l.transactionHash?.toLowerCase() === hash.toLowerCase());
  if (!log) return null;

  return {
    value: log.args.value!.toString(),
    decimals: 18,
    confirmations: Number(latest - receipt.blockNumber) + 1,
    from: String(log.args.from).toLowerCase(),
  };
}

async function viaBscScan(receiver: string, hash: string): Promise<FoundTx | null> {
  const key = process.env.BSCSCAN_API_KEY;
  if (!key) throw new Error("BSCSCAN_API_KEY manquante");
  const url = "https://api.bscscan.com/api?module=account&action=tokentx" +
    `&contractaddress=${USDT_BSC}&address=${receiver}&page=1&offset=100&sort=desc&apikey=${key}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("API BscScan indisponible");
  const json = await res.json();
  if (!Array.isArray(json.result)) throw new Error("Réponse BscScan inattendue");
  const h = hash.toLowerCase();
  const to = receiver.toLowerCase();
  const tx = json.result.find((t: any) => String(t.hash).toLowerCase() === h && String(t.to).toLowerCase() === to);
  if (!tx) return null;
  return {
    value: String(tx.value),
    decimals: Number(tx.tokenDecimal ?? 18),
    confirmations: Number(tx.confirmations ?? 0),
    from: String(tx.from).toLowerCase(),
  };
}

// RPC d'abord ; si erreur réseau, repli sur BscScan. Un « introuvable » ne déclenche pas de repli.
export async function findUsdtTx(receiver: string, hash: string): Promise<FoundTx | null> {
  try {
    return await viaRpc(receiver, hash);
  } catch {
    return await viaBscScan(receiver, hash);
  }
}
