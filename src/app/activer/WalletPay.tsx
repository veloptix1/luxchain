"use client";
// Connexion au portefeuille et envoi du paiement. Le hash de transaction est renvoyé
// au formulaire d'activation, qui le soumet à l'admin pour vérification.
import { useState } from "react";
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
  const { connectors, connect, isPending: connecting } = useConnect();
  const { disconnect } = useDisconnect();
  const chainId = useChainId();
  const { switchChainAsync } = useSwitchChain();
  const { sendTransactionAsync } = useSendTransaction();
  const { writeContractAsync } = useWriteContract();

  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (!chain) {
    return (
      <p className={s.note}>
        Paiement directement depuis un portefeuille non disponible pour cette devise. Copiez l’adresse et payez depuis votre application.
      </p>
    );
  }

  async function pay() {
    setErr("");
    if (!chain) return;
    const value = amount.replace(",", ".").trim();
    if (!/^\d+(\.\d+)?$/.test(value) || Number(value) <= 0) {
      setErr("Entrez le montant envoyé, par exemple 10 ou 10.5.");
      return;
    }
    setBusy(true);
    try {
      const to = await getAddress();
      if (!to || !isAddress(to)) throw new Error("Adresse de réception indisponible.");

      if (chainId !== chain.id) await switchChainAsync({ chainId: chain.id });

      const hash = chain.token
        ? await writeContractAsync({
            address: chain.token,
            abi: erc20Abi,
            functionName: "transfer",
            args: [to, parseUnits(value, chain.decimals)],
            chainId: chain.id,
          })
        : await sendTransactionAsync({
            to: to as `0x${string}`,
            value: parseEther(value),
            chainId: chain.id,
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
          <div className={s.wallets}>
            {connectors.map((c) => (
              <button
                key={c.uid}
                type="button"
                className={s.walletBtn}
                onClick={() => connect({ connector: c })}
                disabled={connecting}
              >
                {c.name === "Injected" ? "Portefeuille du navigateur" : c.name}
              </button>
            ))}
          </div>
          <span className={s.hint}>Trust Wallet, TokenPocket ou MetaMask. Depuis un autre navigateur, choisissez WalletConnect.</span>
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
