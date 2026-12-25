"use client";
// Page d'activation : choix de la monnaie, adresse masquée, paiement par portefeuille ou copie, validation du hash.
import { useState } from "react";
import { submitPayment } from "./actions";
import styles from "./activer.module.css";
import AddressBox from "./AddressBox";
import WalletPay from "./WalletPay";
import AutoPay from "./AutoPay";
import Web3Provider from "./Web3Provider";

export type Currency = {
  id: string;
  code: string;
  name: string;
  network: string;
  memo: string | null;
  explanation: string | null;
  auto_verify?: boolean;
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

function Body({ currencies, history }: Props) {
  const [selectedId, setSelectedId] = useState(currencies[0]?.id ?? "");
  const selected = currencies.find((c) => c.id === selectedId) ?? null;
  const isAuto = !!selected && (selected.auto_verify === true || selected.code.toUpperCase() === "USDT_BEP20");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [hash, setHash] = useState("");
  const [sender, setSender] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function send() {
    if (!selected || sending) return;
    setError("");
    setSending(true);
    const res = await submitPayment(selected.id, hash, sender);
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
              onClick={() => setSelectedId(c.id)}
              aria-pressed={c.id === selectedId}
            >
              <span className={styles.cAvatar}>{c.code.slice(0, 3)}</span>
              <span className={styles.cName}>{c.name}</span>
              <span className={styles.cNet}>{c.network}</span>
            </button>
          ))}
        </div>
      </section>

      {selected && isAuto && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>2. Payez automatiquement</h2>
          <AutoPay key={`a-${selected.id}`} currencyId={selected.id} />
        </section>
      )}

      {selected && !isAuto && (
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>2. Payez à cette adresse</h2>
          {selected.explanation && <p className={styles.explain}>{selected.explanation}</p>}

          <p className={styles.warn}>
            Envoyez uniquement du <strong>{selected.name}</strong> sur le réseau <strong>{selected.network}</strong>.
          </p>
          {selected.memo && <p className={styles.memo}>{selected.memo}</p>}

          <div className={styles.addrLabel}>Adresse de réception</div>
          <AddressBox key={selected.id} currencyId={selected.id} />

          <WalletPay
            key={`w-${selected.id}`}
            code={selected.code}
            network={selected.network}
            getAddress={() => revealAddressFor(selected.id)}
            onHash={(h) => {
              setHash(h);
              setError("");
              setSheetOpen(true);
            }}
          />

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
              Collez le hash de transaction ({selected.name}, {selected.network}) si vous n’avez pas utilisé le portefeuille.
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
            <label htmlFor="sender" className={styles.label}>Adresse de votre portefeuille (qui a envoyé)</label>
            <input id="sender" className={styles.input} type="text" value={sender}
              onChange={(e) => setSender(e.target.value)} placeholder="0x..." autoComplete="off" spellCheck={false} />
            <button
              type="button"
              className={styles.btnPrimary}
              onClick={send}
              disabled={sending || hash.trim().length < 16 || sender.trim().length < 42}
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

// Import tardif pour garder revealAddress côté serveur
import { revealAddress as revealAddressFor } from "./actions";

export default function ActivationClient(props: Props) {
  return (
    <Web3Provider>
      <Body {...props} />
    </Web3Provider>
  );
}
