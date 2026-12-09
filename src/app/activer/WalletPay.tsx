"use client";
// Connexion au portefeuille et envoi du paiement. Affiche les erreurs et explique quoi faire si aucun portefeuille n'est disponible.
import { useEffect, useState } from "react";
import {
  useAccount, useConnect, useDisconnect, useChainId, useSwitchChain,
  useSendTransaction, useWriteContract,
} from "wagmi";
import { parseEther, parseUnits, isAddress, erc20Abi } from "viem";
import s from "./wallet.module.css";

type Chain = { id: number; label: string; token?: `0x${string}`; decimals: number };

// Réseaux et jetons pris en charge par un portefeuille EVM
function resolve(code: string, network: string): Chain | null {
  const n = network.toLowerCase();
  if (n.includes("bnb") || n.includes("bsc")) {
    if (code.toUpperCase().startsWith("USDT")) {
      return { id: 56, label: "USDT (BEP20)", token: "0x55d398326f99059fF775485246999027B3197955", decimals: 18 };
    }
    return { id: 56, label: "BNB", decimals: 18 };
  }
  if (n.includes("ethereum") && code.toUpperCase() === "ETH") {
    return { id: 1, label: "ETH", decimals: 18 };
  }
  return null;
}

export default function WalletPay({
  code, network, getAddress, onHash,
}: {
  code: string;
  network: string;
  getAddress: () => Promise<string | null>;
  onHash: (hash: string) => void;
}) {
  const chain = resolve(code, network);
  const { address: wallet, isConnected } = useAccount();
  const { connectors, connect, isPending: connecting, error: connectError, reset: resetConnect } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();

  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [hasInjected, setHasInjected] = useState(false);

  // Détecte un portefeuille injecté (Trust Wallet, TokenPocket, MetaMask dans leur navigateur)
  useEffect(() => {
    setHasInjected(typeof window !== "undefined" && !!(window as any).ethereum);
  }, []);

  if (!chain) {
    return (
      <p className={s.note}>
        Paiement directement depuis un portefeuille non disponible pour cette devise. Copiez l’adresse et payez depuis votre application.
      </p>
    );
  }

  const injected = connectors.find((c) => c.type === "injected");
  const wc = connectors.find((c) => c.type === "walletConnect");
  const canConnect = (injected && hasInjected) || !!wc;

  async function pay() {
    setErr("");
    const value = amount.replace(",", ".").trim();
    if (!/^\d+(\.\d+)?$/.test(value) || Number(value) <= 0) {
      setErr("Entrez le montant envoyé, par exemple 10 ou 10.5.");
      return;
    }
    setBusy(true);
    try {
      const to = await getAddress();
      if (!to || !isAddress(to)) throw new Error("Adresse de réception indisponible.");

      if (chainId !== chain!.id) await switchChainAsync({ chainId: chain!.id });

      const hash = chain!.token
        ? await writeContractAsync({
            address: chain!.token,
            abi: erc20Abi,
            functionName: "transfer",
            args: [to, parseUnits(value, chain!.decimals)],
            chainId: chain!.id,
          })
        : await sendTransactionAsync({
            to: to as `0x${string}`,
            value: parseEther(value),
            chainId: chain!.id,
          });

      onHash(hash);
    } catch (e) {
      const m = e as { shortMessage?: string; message?: string };
      setErr(m.shortMessage ?? m.message ?? "Transaction annulée ou échouée.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={s.wallet}>
      <strong>Payer avec mon portefeuille</strong>

      {!isConnected ? (
        <>
          {canConnect ? (
            <div className={s.wallets}>
              {injected && hasInjected && (
                <button
                  type="button"
                  className={s.walletBtn}
                  onClick={() => { resetConnect(); connect({ connector: injected }); }}
                  disabled={connecting}
                >
                  {connecting ? "Connexion…" : "Portefeuille du navigateur"}
                </button>
              )}
              {wc && (
                <button
                  type="button"
                  className={s.walletBtn}
                  onClick={() => { resetConnect(); connect({ connector: wc }); }}
                  disabled={connecting}
                >
                  {connecting ? "Connexion…" : "WalletConnect"}
                </button>
              )}
            </div>
          ) : (
            <p className={s.note}>
              Aucun portefeuille détecté dans ce navigateur. Ouvrez cette page dans le navigateur intégré de Trust Wallet ou TokenPocket, ou utilisez la copie de l’adresse.
            </p>
          )}

          {!wc && (
            <span className={s.hint}>WalletConnect n’est pas configuré (variable NEXT_PUBLIC_WC_PROJECT_ID absente).</span>
          )}
          {connectError && (
            <span className={s.err} role="alert">
              Connexion impossible : {connectError.message.split("\n")[0]}
            </span>
          )}
        </>
      ) : (
        <>
          <span className={s.connected}>
            Connecté : {wallet?.slice(0, 6)}…{wallet?.slice(-4)}
          </span>
          <button type="button" className={s.link} onClick={() => disconnect()}>Changer de portefeuille</button>

          <label className={s.hint} htmlFor="amt">Montant envoyé ({chain.label})</label>
          <input
            id="amt"
            className={s.input}
            inputMode="decimal"
            placeholder="ex. 10"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoComplete="off"
          />
          <button type="button" className={s.payBtn} onClick={pay} disabled={busy}>
            {busy ? "Confirmez dans votre portefeuille…" : `Envoyer ${chain.label}`}
          </button>
          <span className={s.hint}>Après l’envoi, le hash est rempli automatiquement. Il reste à valider le paiement.</span>
        </>
      )}

      {err && <span className={s.err} role="alert">{err}</span>}
    </div>
  );
}
