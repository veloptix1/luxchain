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
      <div className={styles.logo}>
        <span className={styles.ring} />
        <span className={`${styles.ring} ${styles.ringB}`} />
        <svg className={styles.arc} viewBox="0 0 140 140" aria-hidden="true">
          <circle cx="70" cy="70" r="66" fill="none" stroke="#C8A24A" strokeWidth="3" strokeLinecap="round" strokeDasharray="95 330" />
        </svg>
        <svg className={styles.mark} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round" />
          <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
            <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5" />
            <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9" />
            <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5" />
          </g>
        </svg>
      </div>
      <div className={styles.word}>Lux<i>Chain</i></div>
      <div className={styles.tag}>Chargement…</div>
      <div className={styles.bar}><i /></div>
    </div>
  );
}
