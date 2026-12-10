import Logo from "./Logo";
// Écran de chargement réutilisable. fadeOut=true : il disparaît seul après ~2,7 s.
// fadeOut=false (défaut) : il reste visible jusqu'à ce que la page soit prête.
import styles from "./splash.module.css";

export default function BrandSplash({ fadeOut = false }: { fadeOut?: boolean }) {
  return (
    <div
      className={`${styles.overlay} ${fadeOut ? styles.overlayFade : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Chargement en cours"
    >
      <div className={styles.word}><Logo height={120} priority /></div>
            <div className={styles.bar}><i /></div>
    </div>
  );
}
