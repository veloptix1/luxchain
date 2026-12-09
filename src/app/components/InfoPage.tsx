// Mise en page commune des pages secondaires (formations, FAQ, légal, etc.).
// Contient aussi les petits blocs réutilisables : carte, liste, questions, note.
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import AppNav from "./AppNav";
import Icon, { type IconName } from "./icons";
import styles from "./InfoPage.module.css";

export default async function InfoPage({
  title,
  icon,
  eyebrow,
  children,
}: {
  title: string;
  icon: IconName;
  eyebrow?: string;
  children: ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();

  return (
    <div className={styles.page}>
      <AppNav showAdmin={!!me?.is_admin} />

      <header className={styles.top}>
        <Link href="/dashboard" className={styles.back} aria-label="Retour au tableau de bord">
          <Icon name="back" size={20} />
        </Link>
        <h1 className={styles.title}>{title}</h1>
        <span className={styles.badgeIco}>
          <Icon name={icon} size={20} />
        </span>
      </header>

      <main className={styles.content}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        {children}
      </main>
    </div>
  );
}

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className={styles.card}>
      {title && <h2 className={styles.cardTitle}>{title}</h2>}
      {children}
    </section>
  );
}

export function Para({ children }: { children: ReactNode }) {
  return <p className={styles.para}>{children}</p>;
}

export function Heading({ children }: { children: ReactNode }) {
  return <h3 className={styles.h}>{children}</h3>;
}

export function Items({ items }: { items: ReactNode[] }) {
  return (
    <ul className={styles.list}>
      {items.map((it, i) => (
        <li key={i} className={styles.item}>
          <span className={styles.check}>
            <Icon name="check" size={16} />
          </span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {items.map((it) => (
        <details key={it.q} className={styles.faq}>
          <summary>
            <span>{it.q}</span>
            <span className={styles.faqChev} aria-hidden="true">⌄</span>
          </summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}

export function ButtonLink({ href, children, icon }: { href: string; children: ReactNode; icon?: IconName }) {
  return (
    <Link href={href} className={styles.btn}>
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}
