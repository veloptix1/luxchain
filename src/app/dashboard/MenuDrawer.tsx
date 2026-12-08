"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./dashboard.module.css";

const LINKS = [
  { href: "/dashboard", label: "Accueil" },
  { href: "/activer", label: "Activer mon compte" },
  { href: "/reseau", label: "Mon réseau" },
  { href: "/upgrades", label: "Upgrades" },
  { href: "/formation", label: "Formation" },
  { href: "/profil", label: "Profil" },
];

export default function MenuDrawer({ name, tier }: { name: string; tier: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.burger}
        aria-label="Ouvrir le menu"
        aria-expanded={open}
        aria-controls="dash-drawer"
        onClick={() => setOpen(true)}
      >
        <span />
        <span />
        <span />
      </button>

      <div
        className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="dash-drawer"
        className={`${styles.drawer} ${open ? styles.drawerOpen : ""}`}
        aria-hidden={!open}
      >
        <div className={styles.drawerHead}>
          <div className={styles.avatarSm}>{name.charAt(0).toUpperCase()}</div>
          <div className={styles.drawerUser}>
            <div className={styles.drawerName}>{name}</div>
            <div className={styles.tier}>{tier}</div>
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label="Fermer le menu"
            onClick={() => setOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className={styles.drawerNav}>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={styles.drawerLink} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>

        <form action="/auth/signout" method="post" className={styles.drawerFoot}>
          <button type="submit" className={styles.logout}>Se déconnecter</button>
        </form>
      </aside>
    </>
  );
}
