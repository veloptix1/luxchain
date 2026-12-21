"use client";
// Menu latéral du tableau de bord : panneau arrondi, sections, icône par bouton. Traduit.
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "../components/icons";
import LangSelect from "../components/LangSelect";
import { useT } from "@/i18n/useT";
import styles from "./MenuDrawer.module.css";

type Item = { href: string; label: string; icon: IconName };
type Group = { title: string; items: Item[] };

export default function MenuDrawer({ name, tier, avatar, adminSlot }: { name: string; tier: string; avatar?: string | null; adminSlot?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname() ?? "";
  const t = useT();

  useEffect(() => { setMounted(true); }, []);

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

  const GROUPS: Group[] = [
    {
      title: t("menu.my_space"),
      items: [
        { href: "/dashboard", label: t("nav.home"), icon: "home" },
        { href: "/profil", label: t("nav.profile"), icon: "user" },
        { href: "/reseau", label: t("nav.network"), icon: "network" },
        { href: "/upgrades", label: t("nav.upgrades"), icon: "upgrade" },
      ],
    },
    {
      title: t("menu.earn"),
      items: [
        { href: "/gagner-plus", label: t("menu.earn_more"), icon: "coins" },
        { href: "/minage", label: t("menu.mining"), icon: "tasks" },
        { href: "/p2p", label: t("menu.p2p"), icon: "coins" },
        { href: "/formations", label: t("menu.courses"), icon: "book" },
        { href: "/annuaire", label: t("menu.directory"), icon: "directory" },
        { href: "/notifications", label: t("notif.title"), icon: "bell" },
      ],
    },
    {
      title: t("menu.help"),
      items: [
        { href: "/support/tickets", label: t("menu.support"), icon: "support" },
        { href: "/faq", label: t("menu.faq"), icon: "faq" },
      ],
    },
    {
      title: t("menu.legal"),
      items: [
        { href: "/conditions", label: t("menu.terms"), icon: "file" },
        { href: "/confidentialite", label: t("menu.privacy"), icon: "shield" },
      ],
    },
  ];

  return (
    <>
      <button
        type="button"
        className={styles.burger}
        aria-label={t("menu.open")}
        aria-expanded={open}
        aria-controls="lc-drawer"
        onClick={() => setOpen(true)}
      >
        <span /><span /><span />
      </button>

      {mounted && createPortal(
        <>
          <div
            className={`${styles.overlay} ${open ? styles.overlayOpen : ""}`}
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <aside
            id="lc-drawer"
            className={`${styles.drawer} ${open ? styles.drawerOpen : ""}`}
            aria-hidden={!open}
            aria-label={t("menu.label")}
          >
            <div className={styles.head}>
              <span className={styles.avatar}>
                {avatar
                  ? <img src={avatar} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                  : name.charAt(0).toUpperCase()}
              </span>
              <div className={styles.who}>
                <div className={styles.name}>{name}</div>
                <span className={styles.tier}>{tier}</span>
              </div>
              <button type="button" className={styles.close} aria-label={t("menu.close")} onClick={() => setOpen(false)}>
                <Icon name="close" size={18} />
              </button>
            </div>

            <nav className={styles.body} aria-label={t("menu.label")}>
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
        </>,
        document.body
      )}
    </>
  );
}
