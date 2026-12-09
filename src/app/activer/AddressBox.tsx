"use client";
// Affiche l'adresse masquée. La copie la récupère sur le serveur, au moment du clic.
import { useState } from "react";
import { revealAddress } from "./actions";
import s from "./wallet.module.css";

export default function AddressBox({ currencyId }: { currencyId: string }) {
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function copy() {
    setErr("");
    setBusy(true);
    try {
      const address = await revealAddress(currencyId);
      if (!address) {
        setErr("Adresse indisponible pour le moment.");
        return;
      }
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErr("Copie impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className={s.addrBox} aria-label="Adresse de réception masquée">
        <span className={s.mask}>••••••••••••••••••••••••••••••••</span>
        <span className={s.hint}>masquée</span>
      </div>
      <button type="button" className={s.copy} onClick={copy} disabled={busy}>
        {busy ? "Préparation…" : copied ? "Adresse copiée ✓" : "Copier l’adresse"}
      </button>
      {err && <span className={s.err} role="alert">{err}</span>}
      <span className={s.hint}>Collez l’adresse dans votre portefeuille, puis vérifiez les premiers et derniers caractères avant d’envoyer.</span>
    </>
  );
}
