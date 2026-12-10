"use client";
// Navigation de l'application : barre basse sur téléphone, menu latéral fixe sur ordinateur.
// showAdmin : affiche la section Administration (à passer seulement si le compte est admin).
// bottom={false} : n'affiche pas la barre basse (utile sur les pages admin qui ont déjà leurs boutons).
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import styles from "./AppNav.module.css";

type Item = { href: string; label: string; icon: ReactNode };

const MAIN: Item[] = [
  {
    href: "/dashboard",
    label: "Accueil",
    icon: (<><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></>),
  },
  {
    href: "/reseau",
    label: "Réseau",
    icon: (<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>),
  },
  {
    href: "/upgrades",
    label: "Upgrades",
    icon: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  },
  {
    href: "/profil",
    label: "Profil",
    icon: (<><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>),
  },
];

const ADMIN: Item[] = [
  { href: "/admin", label: "Tour de contrôle", icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /> },
  {
    href: "/admin/utilisateurs",
    label: "Utilisateurs",
    icon: (<><circle cx="9" cy="7" r="4" /><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2" /></>),
  },
  {
    href: "/admin/devises",
    label: "Devises",
    icon: (<><circle cx="12" cy="12" r="9" /><path d="M12 7v10M9.5 9.5c0-1 1.1-1.5 2.5-1.5s2.5.6 2.5 1.5-1.1 1.4-2.5 1.6-2.5.7-2.5 1.6 1.1 1.5 2.5 1.5 2.5-.5 2.5-1.5" /></>),
  },
  {
    href: "/admin/journal",
    label: "Journal",
    icon: (<><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" /></>),
  },
  {
    href: "/admin/reglages",
    label: "Réglages",
    icon: (<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>),
  },
  {
    href: "/admin/offres",
    label: "Niveaux & paliers",
    icon: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  },
  {
    href: "/admin/retraits",
    label: "Retraits",
    icon: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2" /></>,
  },
];

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));
}

export default function AppNav({ showAdmin = false, bottom = true }: { showAdmin?: boolean; bottom?: boolean }) {
  const pathname = usePathname() ?? "";

  const renderLink = (it: Item, cls: string, activeCls: string) => {
    const on = isActive(pathname, it.href);
    return (
      <Link
        key={it.href}
        href={it.href}
        className={`${cls} ${on ? activeCls : ""}`}
        aria-current={on ? "page" : undefined}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {it.icon}
        </svg>
        <span>{it.label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Téléphone : barre du bas */}
      {bottom && (
        <nav className={styles.bottom} aria-label="Navigation principale">
          {MAIN.map((it) => renderLink(it, styles.item, styles.active))}
        </nav>
      )}

      {/* Ordinateur : menu latéral fixe */}
      <aside className={styles.side} aria-label="Menu latéral">
        <Link href="/dashboard" className={styles.brand} aria-label="LuxChain, accueil">
          <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
            <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round" />
            <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
              <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5" />
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9" />
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5" />
            </g>
          </svg>
          <span>Lux<i>Chain</i></span>
        </Link>

        <nav className={styles.sideNav} aria-label="Pages">
          {MAIN.map((it) => renderLink(it, styles.sideLink, styles.sideActive))}
        </nav>

        {showAdmin && (
          <>
            <p className={styles.sep}>Administration</p>
            <nav className={styles.sideNav} aria-label="Administration">
              {ADMIN.map((it) => renderLink(it, styles.sideLink, styles.sideActive))}
            </nav>
          </>
        )}
      </aside>
    </>
  );
}
