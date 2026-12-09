// Affichée automatiquement pour toute adresse qui n'existe pas.
import Link from "next/link";
import styles from "./errors.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.box} aria-labelledby="titre-404">
        <div className={styles.badge} aria-hidden="true">?</div>
        <p className={styles.code}>ERREUR 404</p>
        <h1 id="titre-404" className={styles.title}>Page introuvable</h1>
        <p className={styles.text}>Cette page n’existe pas ou a été déplacée.</p>
        <div className={styles.actions}>
          <Link href="/dashboard" className={styles.btn}>Retour au tableau de bord</Link>
        </div>
      </section>
    </main>
  );
}
