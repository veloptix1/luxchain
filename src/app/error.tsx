"use client";
// Affichée quand une page plante. Le détail technique est écrit dans la console du navigateur.
import { useEffect } from "react";
import styles from "./errors.module.css";

export default function Erreur({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[LuxChain] Erreur non gérée :", error);
  }, [error]);

  return (
    <main className={styles.page}>
      <section className={styles.box} aria-labelledby="titre-500">
        <div className={`${styles.badge} ${styles.badgeBad}`} aria-hidden="true">×</div>
        <p className={styles.code}>ERREUR 500</p>
        <h1 id="titre-500" className={styles.title}>Une erreur est survenue</h1>
        <p className={styles.text}>
          Nous n’avons pas pu afficher cette page. Réessayez, et si le problème continue, contactez le support.
        </p>
        {error.digest && <p className={styles.digest}>Référence : {error.digest}</p>}
        <div className={styles.actions}>
          <button type="button" className={styles.btn} onClick={() => reset()}>Réessayer</button>
          <a href="/dashboard" className={`${styles.btn} ${styles.btnGhost}`}>Retour au tableau de bord</a>
        </div>
      </section>
    </main>
  );
}
