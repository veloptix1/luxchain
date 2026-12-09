"use client";
// Affichée quand l'appareil n'a plus de connexion internet.
// Dès que la connexion revient, l'utilisateur est renvoyé automatiquement au tableau de bord.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "../errors.module.css";

export default function HorsConnexion() {
  const router = useRouter();

  useEffect(() => {
    const surRetour = () => router.replace("/dashboard");
    window.addEventListener("online", surRetour);
    return () => window.removeEventListener("online", surRetour);
  }, [router]);

  return (
    <main className={styles.page}>
      <section className={styles.box} aria-labelledby="titre-offline">
        <div className={styles.badge} aria-hidden="true">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 1l22 22" />
            <path d="M16.7 11.1A10 10 0 0 1 22 13" />
            <path d="M5 12.6a10 10 0 0 1 4.2-2.5" />
            <path d="M2 8.8a15 15 0 0 1 4-2.8" />
            <path d="M10.7 5.1A15 15 0 0 1 22 8.8" />
            <path d="M8.5 16.4a5 5 0 0 1 4.6-1.4" />
            <path d="M12 20h.01" />
          </svg>
        </div>
        <p className={styles.code}>HORS CONNEXION</p>
        <h1 id="titre-offline" className={styles.title}>Pas de connexion internet</h1>
        <p className={styles.text}>
          Vérifiez votre réseau mobile ou votre Wi-Fi. Dès que la connexion revient, vous serez redirigé automatiquement.
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.btn} onClick={() => window.location.reload()}>Réessayer</button>
        </div>
      </section>
    </main>
  );
}
