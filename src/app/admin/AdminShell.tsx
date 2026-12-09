// Structure commune de la tour de contrôle : en-tête, boutons de navigation, messages.
import Link from "next/link";
import styles from "./control.module.css";

const SECTIONS = [
  { href: "/admin", label: "Vue d’ensemble" },
  { href: "/admin/utilisateurs", label: "Utilisateurs" },
  { href: "/admin/devises", label: "Devises" },
  { href: "/admin/journal", label: "Journal" },
  { href: "/dashboard", label: "Mon tableau de bord" },
];

type Props = {
  title: string;
  active: string;
  ok?: string;
  err?: string;
  children: React.ReactNode;
};

export default function AdminShell({ title, active, ok, err, children }: Props) {
  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href="/dashboard" className={styles.back} aria-label="Retour au tableau de bord">←</Link>
        <h1 className={styles.title}>{title}</h1>
        <span className={styles.tag}>ADMIN</span>
      </header>

      {/* Boutons vers toutes les sections admin */}
      <nav className={styles.navGrid} aria-label="Navigation admin">
        {SECTIONS.map((s) => {
          const isSite = s.href === "/dashboard";
          const on = !isSite && (active === s.href || (s.href !== "/admin" && active.startsWith(s.href)));
          return (
            <Link
              key={s.href}
              href={s.href}
              className={`${styles.navBtn} ${on ? styles.navBtnOn : ""} ${isSite ? styles.navBtnSite : ""}`}
              aria-current={on ? "page" : undefined}
            >
              {s.label}
            </Link>
          );
        })}
      </nav>

      <main className={styles.content}>
        {ok && <div className={styles.okMsg} role="status">{ok}</div>}
        {err && <div className={styles.errMsg} role="alert">{err}</div>}
        {children}
      </main>
    </div>
  );
}
