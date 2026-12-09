// Affichée quand un utilisateur tente d'ouvrir une page qui ne lui est pas permise (ex. /admin).
import Link from "next/link";
import styles from "../errors.module.css";

export default function AccesRefuse() {
  return (
    <main className={styles.page}>
      <section className={styles.box} aria-labelledby="titre-403">
        <div className={`${styles.badge} ${styles.badgeBad}`} aria-hidden="true">!</div>
        <p className={styles.code}>ERREUR 403</p>
        <h1 id="titre-403" className={styles.title}>Accès refusé</h1>
        <p className={styles.text}>Vous n’avez pas les droits nécessaires pour voir cette page.</p>
        <div className={styles.actions}>
          <Link href="/dashboard" className={styles.btn}>Retour au tableau de bord</Link>
        </div>
      </section>
    </main>
  );
}
