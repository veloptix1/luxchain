"use client";
// Menu latéral du tableau de bord : panneau arrondi, sections, une icône SVG par bouton.

import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "../components/icons";
import LangSelect from "../components/LangSelect";
import ThemeToggle from "../components/ThemeToggle";
import { useT } from "@/i18n/useT";
import styles from "./MenuDrawer.module.css";

type Item = { href: string; label: string; icon: IconName };
type Group = { title: string; items: Item[] };

const GROUPS: Group[] = [
  {
    title: "Mon espace",
    items: [
      { href: "/dashboard", label: "Accueil", icon: "home" },
      { href: "/profil", label: "Mon profil", icon: "user" },
      { href: "/reseau", label: "Mon réseau", icon: "network" },
      { href: "/upgrades", label: "Upgrades", icon: "upgrade" },
    ],
  },
  {
    title: "Gains et activités",
    items: [
      { href: "/gagner-plus", label: "Gagner plus", icon: "coins" },
      { href: "/notifications", label: "Notifications", icon: "bell" },
      { href: "/minage", label: "Minage", icon: "tasks" },
      { href: "/p2p", label: "Marché P2P", icon: "coins" },
      { href: "/formations", label: "Formations", icon: "book" },
      { href: "/annuaire", label: "Annuaire", icon: "directory" },
    ],
  },
  {
    title: "Aide",
    items: [
      { href: "/support", label: "Support", icon: "support" },
      { href: "/faq", label: "FAQ", icon: "faq" },
    ],
  },
  {
    title: "Légal",
    items: [
      { href: "/conditions", label: "Conditions d’utilisation", icon: "file" },
      { href: "/confidentialite", label: "Politique de confidentialité", icon: "shield" },
    ],
  },
];

export default function MenuDrawer({ name, tier, adminSlot }: { name: string; tier: string; adminSlot?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const t = useT();
  const pathname = usePathname() ?? "";
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  // Fermeture avec Échap et blocage du défilement de la page derrière
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const prev = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={styles.burger}
        aria-label="Ouvrir le menu"
        aria-expanded={open}
        aria-controls="lc-drawer"
        onClick={() => setOpen(true)}
      >
        <span />
        <span />
        <span />
      </button>

      {mounted && createPortal(<>
      <div
        className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="lc-drawer"
        className={`${styles.drawer} ${open ? styles.drawerOpen : ""}`}
        aria-hidden={!open}
        aria-label="Menu"
      >
        <div className={styles.head}>
          <span className={styles.avatar}>{name.charAt(0).toUpperCase()}</span>
          <div className={styles.who}>
            <div className={styles.name}>{name}</div>
            <span className={styles.tier}>{tier}</span>
          </div>
          <button type="button" className={styles.close} aria-label="Fermer le menu" onClick={() => setOpen(false)}>
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className={styles.body} aria-label="Navigation du menu">
          {GROUPS.map((g) => (
            <section key={g.title} className={styles.group}>
              <p className={styles.groupTitle}>{g.title}</p>
              {g.items.map((it) => {
                const on = pathname === it.href;
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    className={`${styles.link} ${on ? styles.linkOn : ""}`}
                    aria-current={on ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <span className={styles.ico}><Icon name={it.icon} size={19} /></span>
                    <span className={styles.label}>{it.label}</span>
                    <span className={styles.chev} aria-hidden="true">›</span>
                  </Link>
                );
              })}
            </section>
          ))}
        </nav>

        <div className={styles.lang}><ThemeToggle /></div>
        <div className={styles.lang}><LangSelect /></div>
        <div className={styles.foot}>
          {adminSlot}
          <form action="/auth/signout" method="post">
            <button type="submit" className={styles.logout}>
              <Icon name="logout" size={18} />
              {t("nav.logout")}
            </button>
          </form>
        </div>
      </aside>
    </>, document.body)}
    </>
  );
}
