// Lecture seule de la blockchain BNB Smart Chain via BscScan. Aucune clé privée.
const USDT_BSC = "0x55d398326f99059ff775485246999027b3197955";

export type FoundTx = { value: string; decimals: number; confirmations: number; from: string };

export async function findUsdtTx(receiver: string, hash: string): Promise<FoundTx | null> {
  const key = process.env.BSCSCAN_API_KEY;
  if (!key) throw new Error("BSCSCAN_API_KEY manquante");
  const url = "https://api.etherscan.io/v2/api?chainid=56&module=account&action=tokentx" +
    `&contractaddress=${USDT_BSC}&address=${receiver}&page=1&offset=100&sort=desc&apikey=${key}`;

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("API BscScan indisponible");
  const json = await res.json();
  if (!Array.isArray(json.result)) throw new Error("Réponse BscScan inattendue");

  const h = hash.toLowerCase();
  const to = receiver.toLowerCase();
  const tx = json.result.find(
    (t: any) => String(t.hash).toLowerCase() === h && String(t.to).toLowerCase() === to
  );
  if (!tx) return null;
  return {
    value: String(tx.value),
    decimals: Number(tx.tokenDecimal ?? 18),
    confirmations: Number(tx.confirmations ?? 0),
    from: String(tx.from).toLowerCase(),
  };
}
