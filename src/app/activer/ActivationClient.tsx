"use client";

import { useState } from "react";
import { submitPayment } from "./actions";
import styles from "./activer.module.css";

export type Currency = {
  id: string;
  code: string;
  name: string;
  network: string;
  address: string;
  memo: string | null;
  explanation: string | null;
};

export type PaymentItem = {
  id: string;
  status: string;
  tx: string;
  currency: string;
  date: string;
};

const STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "En vérification", cls: styles.pillPending },
  approved: { label: "Approuvé", cls: styles.pillOk },
  rejected: { label: "Refusé", cls: styles.pillBad },
};

type Props = { currencies: Currency[]; history: PaymentItem[] };

export default function ActivationClient({ currencies, history }: Props) {
  const [selectedId, setSelectedId] = useState(currencies[0]?.id ?? "");
  const selected = currencies.find((c) => c.id === selectedId) ?? null;

  const [copied, setCopied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [hash, setHash] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function copy() {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(selected.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Copie impossible : l'adresse reste sélectionnable à la main */
    }
  }

  async function send() {
    if (!selected || sending) return;
    setError("");
    setSending(true);
    const res = await submitPayment(selected.id, hash);
    setSending(false);
    if (res.ok) {
      setSent(true);
      setSheetOpen(false);
      setHash("");
    } else {
      setError(res.error);
    }
  }

  if (currencies.length === 0) {
    return (
      <div className={styles.empty}>
        Les moyens de paiement sont en cours de configuration. Revenez dans quelques instants.
      </div>
    );
  }

  return (
    <>
      {sent && (
        <div className={styles.banner} role="status">
          Paiement envoyé. L’administrateur va vérifier la transaction et activer votre compte.
        </div>
      )}

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>1. Choisissez la monnaie</h2>
        <div className={styles.grid}>
          {currencies.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`${styles.currency} ${c.id === selectedId ? styles.currencyOn : ""}`}
              onClick={() => { setSelectedId(c.id); setCopied(false); }}
              aria-pressed={c.id === selectedId}
            >
              <span className={styles.cAvatar}>{c.code.slice(0, 3)}</span>
              <span className={styles.cName}>{c.name}</span>
              <span className={styles.cNet}>{c.network}</span>
            </button>
          ))}
        </div>
      </section>

      {selected && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>2. Payez à cette adresse</h2>
          {selected.explanation && <p className={styles.explain}>{selected.explanation}</p>}

          <p className={styles.warn}>
            Envoyez uniquement du <strong>{selected.name}</strong> sur le réseau <strong>{selected.network}</strong>.
          </p>
          {selected.memo && <p className={styles.memo}>{selected.memo}</p>}

          <div className={styles.addrLabel}>Adresse de réception</div>
          <div className={styles.addrBox}>
            <code className={styles.addr}>{selected.address}</code>
          </div>
          <button type="button" className={styles.btnGhostFull} onClick={copy}>
            {copied ? "Adresse copiée ✓" : "Copier l’adresse"}
          </button>

          <button
            type="button"
            className={styles.btnPrimary}
            onClick={() => { setError(""); setSheetOpen(true); }}
          >
            J’ai payé
          </button>
        </section>
      )}

      {history.length > 0 && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Mes demandes</h2>
          <ul className={styles.list}>
            {history.map((h) => {
              const st = STATUS[h.status] ?? { label: h.status, cls: styles.pillPending };
              return (
                <li key={h.id} className={styles.row}>
                  <div className={styles.rowInfo}>
                    <div className={styles.rowName}>{h.currency}</div>
                    <div className={styles.rowDate}>{new Date(h.date).toLocaleString("fr-FR")}</div>
                  </div>
                  <span className={`${styles.pill} ${st.cls}`}>{st.label}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {sheetOpen && selected && (
        <div className={styles.sheetWrap} role="dialog" aria-modal="true" aria-labelledby="sheetTitle">
          <div className={styles.overlay} onClick={() => !sending && setSheetOpen(false)} />
          <div className={styles.sheet}>
            <div className={styles.grab} />
            <h2 id="sheetTitle" className={styles.sheetTitle}>Confirmer votre paiement</h2>
            <p className={styles.sheetText}>
              Collez le hash de transaction ({selected.name}, {selected.network}) copié depuis votre portefeuille ou votre application d’échange.
            </p>
            <label htmlFor="hash" className={styles.label}>Hash de transaction</label>
            <input
              id="hash"
              className={styles.input}
              type="text"
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              placeholder="Collez le hash ici"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              autoComplete="off"
            />
            {error && <div className={styles.error} role="alert">{error}</div>}
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={send}
              disabled={sending || hash.trim().length < 16}
            >
              {sending ? "Envoi en cours…" : "Valider mon paiement"}
            </button>
            <button type="button" className={styles.btnGhostFull} onClick={() => setSheetOpen(false)} disabled={sending}>
              Annuler
            </button>
          </div>
        </div>
      )}
    </>
  );
}
