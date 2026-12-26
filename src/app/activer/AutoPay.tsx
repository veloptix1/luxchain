"use client";
// Paiement USDT BEP20 : montant unique, paiement depuis le wallet, vérification continue jusqu'à l'activation.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAccount, useConnect, useDisconnect, useChainId, useSwitchChain, useWriteContract } from "wagmi";
import { parseUnits } from "viem";
import { createClient } from "@/lib/supabase/client";
import { revealAddress } from "./actions";
import s from "./wallet.module.css";

const USDT_BSC = "0x55d398326f99059fF775485246999027B3197955" as const;
const CONF_REQUIRED = 3;
const CHECK_MS = 10000;

const ERC20_TRANSFER = [{
  type: "function", name: "transfer", stateMutability: "nonpayable",
  inputs: [{ name: "to", type: "address" }, { name: "value", type: "uint256" }],
  outputs: [{ type: "bool" }],
}] as const;

type Req = { id: string; amount: number; code: string; expires_at: string };

function Spin({ children }: { children: ReactNode }) {
  return (
    <span className={s.hint} style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{
        width: 14, height: 14, flex: "none", borderRadius: "50%",
        border: "2px solid rgba(11,27,58,.2)", borderTopColor: "#C8A24A",
        animation: "lcspin .8s linear infinite", display: "inline-block",
      }} />
      {children}
    </span>
  );
}

export default function AutoPay({ currencyId }: { currencyId: string }) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [req, setReq] = useState<Req | null>(null);
  const [err, setErr] = useState("");
  const [approved, setApproved] = useState(false);
  const [conf, setConf] = useState<number | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(Date.now());

  const inflight = useRef(false);
  const stopped = useRef(false);

  const { address: wallet, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { writeContractAsync } = useWriteContract();

  // 1. Création (ou reprise) de la demande avec son montant unique
  useEffect(() => {
    supabase.rpc("chain_create_request", { p_currency: currencyId }).then(({ data, error }) => {
      if (error) setErr(error.message);
      else setReq(data as Req);
    });
  }, [currencyId, supabase]);

  // 2. Vérification continue : une seule boucle, jamais deux requêtes en même temps
  useEffect(() => {
    if (!req) return;
    stopped.current = false;

    const verify = async () => {
      if (inflight.current || stopped.current) return;
      inflight.current = true;
      try {
        const res = await fetch("/api/check-my-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ requestId: req.id }),
        });
        const j = await res.json().catch(() => null);
        if (stopped.current) return;

        if (j?.status === "approved") {
          stopped.current = true;
          setApproved(true);
          router.refresh();
          return;
        }

        const { data: t } = await supabase.from("chain_transfers")
          .select("confirmations").eq("request_id", req.id)
          .order("block_number", { ascending: false }).limit(1).maybeSingle();
        if (!stopped.current && t) setConf(t.confirmations);
      } catch {
        // Erreur réseau ponctuelle : on réessaie au prochain tour
      } finally {
        inflight.current = false;
      }
    };

    verify();
    const id = setInterval(verify, CHECK_MS);
    return () => { stopped.current = true; clearInterval(id); };
  }, [req?.id, supabase, router]);

  // 3. Horloge du délai
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(clock);
  }, []);

  const left = req ? Math.max(0, Math.floor((new Date(req.expires_at).getTime() - now) / 1000)) : 1;
  const expired = !!req && !approved && left === 0 && conf === null && !txHash;

  useEffect(() => {
    if (expired) router.refresh();
  }, [expired, router]);

  async function copyAddress() {
    const a = await revealAddress(currencyId);
    if (a) {
      await navigator.clipboard.writeText(a);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function pay() {
    if (!req || busy) return;
    setBusy(true);
    setErr("");
    try {
      const to = await revealAddress(currencyId);
      if (!to) throw new Error("Adresse de réception indisponible.");
      if (chainId !== 56) await switchChainAsync({ chainId: 56 });
      const hash = await writeContractAsync({
        address: USDT_BSC,
        abi: ERC20_TRANSFER,
        functionName: "transfer",
        args: [to as `0x${string}`, parseUnits(req.amount.toFixed(3), 18)],
        chainId: 56,
      });
      setTxHash(hash);
    } catch (e) {
      const m = e as { shortMessage?: string; message?: string };
      setErr(m.shortMessage ?? m.message ?? "Paiement annulé.");
    } finally {
      setBusy(false);
    }
  }

  if (!req) return err
    ? <p className={s.err} role="alert">{err}</p>
    : <Spin>Préparation de votre paiement…</Spin>;

  const showActions = !approved && !expired;

  return (
    <div className={s.wallet}>
      <style>{"@keyframes lcspin{to{transform:rotate(360deg)}}"}</style>

      <span className={s.hint}>Montant à envoyer</span>
      <strong className={s.quoteAmt}>{req.amount.toFixed(3)} USDT</strong>
      <span className={s.hint}>Réseau BSC (BEP20). Délai : {Math.floor(left / 60)} min {String(left % 60).padStart(2, "0")} s.</span>

      {approved ? (
        <span className={s.connected}>Paiement reçu. Votre compte est activé.</span>
      ) : expired ? (
        <span className={s.err}>Délai dépassé. Rechargez la page pour obtenir un nouveau montant.</span>
      ) : busy ? (
        <Spin>Confirmez le paiement dans votre wallet…</Spin>
      ) : conf !== null && conf >= CONF_REQUIRED ? (
        <Spin>Paiement confirmé. Activation de votre compte en cours…</Spin>
      ) : conf !== null ? (
        <Spin>Paiement détecté. Confirmations : {conf} / {CONF_REQUIRED}</Spin>
      ) : txHash ? (
        <Spin>Transaction envoyée. Recherche sur la blockchain…</Spin>
      ) : (
        <span className={s.hint}>En attente de votre paiement. La validation est automatique.</span>
      )}

      {showActions && (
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
              <button type="button" className={s.payBtn} onClick={pay} disabled={busy || !!txHash}>
                {busy ? "Confirmez dans votre wallet…" : txHash ? "Paiement envoyé" : `Payer ${req.amount.toFixed(3)} USDT`}
              </button>
              {!txHash && (
                <button type="button" className={s.link} onClick={() => disconnect()}>Changer de wallet</button>
              )}
            </>
          )}
        </>
      )}

      {err && <span className={s.err} role="alert">{err}</span>}
    </div>
  );
}
