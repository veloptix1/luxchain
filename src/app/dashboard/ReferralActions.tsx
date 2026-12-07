"use client";

import { useState } from "react";
import styles from "./dashboard.module.css";

export default function ReferralActions({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* Copie impossible sur cet appareil : rien à faire */
    }
  }

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Rejoins LuxChain",
          text: "Inscris-toi sur LuxChain avec mon lien :",
          url: link,
        });
      } catch {
        /* Partage annulé */
      }
    } else {
      copy();
    }
  }

  return (
    <div className={styles.refBtns}>
      <button type="button" className={styles.btnGold} onClick={copy}>
        {copied ? "Lien copié ✓" : "Copier le lien"}
      </button>
      <button type="button" className={styles.btnGhost} onClick={share}>
        Partager
      </button>
    </div>
  );
}
