"use client";
// Paiement automatique USDT BEP20 : montant exact, paiement wallet, suivi jusqu'à l'activation.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain, useWriteContract } from "wagmi";
import { parseUnits } from "viem";
import { createClient } from "@/lib/supabase/client";
import { revealAddress } from "./actions";
import s from "./wallet.module.css";

const USDT_BSC = "0x55d398326f99059fF775485246999027B3197955" as const;

type Req = { id: string; amount: number; code: string; expires_at: string };

export default function AutoPay({ currencyId }: { currencyId: string }) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [req, setReq] = useState<Req | null>(null);
  const [err, setErr] = useState("");
  const [status, setStatus] = useState("pending");
  const [conf, setConf] = useState<{ n: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);

  const { address: wallet, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  // 1. Demande (montant exact)
  useEffect(() => {
    supabase.rpc("chain_create_request", { p_currency: currencyId }).then(({ data, error }) => {
      if (error) setErr(error.message);
      else setReq(data as Req);
    });
  }, [currencyId, supabase]);

  // 2. Lie le wallet connecté à la demande : c'est ainsi que le serveur reconnaît le payeur
  useEffect(() => {
    if (!req || !isConnected || !wallet) return;
    supabase.rpc("chain_set_sender", { p_request: req.id, p_sender: wallet }).then(({ error }) => {
      if (error) setErr(error.message);
    });
  }, [req?.id, isConnected, wallet, supabase]);

  // 3. Suivi du statut et des confirmations
  useEffect(() => {
    if (!req) return;
    const tick = async () => {
      const { data: p } = await supabase.from("payment_requests").select("status").eq("id", req.id).maybeSingle();
      if (p?.status) setStatus(p.status);
      const { data: t } = await supabase.from("chain_transfers")
        .select("confirmations").eq("request_id", req.id)
        .order("block_number", { ascending: false }).limit(1).maybeSingle();
      if (t) setConf({ n: t.confirmations });
      if (p?.status === "approved") router.refresh();
    };
    tick();
    const id = setInterval(tick, 8000);
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(id); clearInterval(clock); };
  }, [req?.id, supabase, router]);

  async function copyAddress() {
    const a = await revealAddress(currencyId);
    if (a) { await navigator.clipboard.writeText(a); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  }

  async function pay() {
    if (!req) return;
    setBusy(true); setErr("");
    try {
      const to = await revealAddress(currencyId);
      if (!to) throw new Error("Adresse de réception indisponible.");
      if (chainId !== 56) await switchChainAsync({ chainId: 56 });
      await writeContractAsync({
        address: USDT_BSC,
        abi: [{ type: "function", name: "transfer", stateMutability: "nonpayable",
          inputs: [{ name: "to", type: "address" }, { name: "value", type: "uint256" }], outputs: [{ type: "bool" }] }],
        functionName: "transfer",
        args: [to as `0x${string}`, parseUnits(req.amount.toFixed(2), 18)],
        chainId: 56,
      });
    } catch (e) {
      const m = e as { shortMessage?: string; message?: string };
      setErr(m.shortMessage ?? m.message ?? "Paiement annulé.");
    } finally {
      setBusy(false);
    }
  }

  if (!req) return err
    ? <p className={s.err} role="alert">{err}</p>
    : <p className={s.hint}>Préparation de votre paiement…</p>;

  const left = Math.max(0, Math.floor((new Date(req.expires_at).getTime() - now) / 1000));
  const expired = left === 0 && status === "pending";

  return (
    <div className={s.wallet}>
      <span className={s.hint}>Montant à envoyer</span>
      <strong className={s.quoteAmt}>{req.amount.toFixed(2)} USDT</strong>
      <span className={s.hint}>Réseau BSC (BEP20). Délai : {Math.floor(left / 60)} min {String(left % 60).padStart(2, "0")} s.</span>

      {status === "approved" ? (
        <span className={s.connected}>Paiement reçu. Votre compte est activé.</span>
      ) : expired ? (
        <span className={s.err}>Délai dépassé. Rechargez la page pour obtenir une nouvelle demande.</span>
      ) : conf ? (
        <span className={s.hint}>
          {conf.n >= 12 ? "Paiement confirmé, activation en cours…" : `Paiement détecté. Confirmations : ${conf.n} / 12`}
        </span>
      ) : (
        <span className={s.hint}>En attente de votre paiement. La validation est automatique.</span>
      )}

      {status === "pending" && !expired && (
        <>
          <button type="button" className={s.link} onClick={copyAddress}>
            {copied ? "Adresse copiée ✓" : "Copier l’adresse de réception"}
          </button>

          {!isConnected ? (
            <div className={s.wallets}>
              {connectors.slice(0, 2).map((c) => (
                <button key={c.uid} type="button" className={s.walletBtn} disabled={isPending}
                  onClick={() => connect({ connector: c, chainId: 56 })}>
                  {isPending ? "Connexion…" : c.name === "Injected" ? "Portefeuille du navigateur" : c.name}
                </button>
              ))}
            </div>
          ) : (
            <>
              <span className={s.connected}>Connecté : {wallet?.slice(0, 6)}…{wallet?.slice(-4)}</span>
              <button type="button" className={s.payBtn} onClick={pay} disabled={busy}>
                {busy ? "Confirmez dans votre wallet…" : `Payer ${req.amount.toFixed(2)} USDT`}
              </button>
              <button type="button" className={s.link} onClick={() => disconnect()}>Changer de wallet</button>
            </>
          )}
        </>
      )}
      {err && <span className={s.err} role="alert">{err}</span>}
    </div>
  );
}
