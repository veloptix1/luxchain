// Profil : informations du compte, parrainage, aide et déconnexion.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AppNav from "../components/AppNav";
import Icon, { type IconName } from "../components/icons";
import MenuDrawer from "../dashboard/MenuDrawer";
import ReferralActions from "../dashboard/ReferralActions";
import styles from "./profil.module.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://luxchain-prod.vercel.app";

const money = (v: number | string | null) =>
  Number(v ?? 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function Profil() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!p?.is_active) redirect("/activer");

  const name: string = p.full_name || user.email?.split("@")[0] || "Utilisateur";
  const tier: string = p.current_tier || "Membre";
  const code: string = p.referral_code || "LUXCHAIN";
  const link = `${SITE_URL}/inscription?ref=${code}`;

  const joined = new Date(user.created_at).toLocaleDateString("fr-FR", {
    day: "numeric", month: "long", year: "numeric",
  });

  const rows: { label: string; value: string; icon: IconName }[] = [
    { label: "E-mail", value: user.email ?? "—", icon: "mail" },
    { label: "Palier", value: tier, icon: "upgrade" },
    { label: "Filleuls directs", value: String(p.direct_referrals_count ?? 0), icon: "network" },
    { label: "Solde", value: `$${money(p.balance)}`, icon: "coins" },
    { label: "Membre depuis", value: joined, icon: "calendar" },
  ];

  const aide: { href: string; label: string; icon: IconName }[] = [
    { href: "/support", label: "Contacter le support", icon: "support" },
    { href: "/faq", label: "Questions fréquentes", icon: "faq" },
    { href: "/conditions", label: "Conditions d’utilisation", icon: "file" },
    { href: "/confidentialite", label: "Politique de confidentialité", icon: "shield" },
  ];

  return (
    <div className={styles.page}>
      <AppNav showAdmin={!!p.is_admin} />

      <header className={styles.top}>
        <MenuDrawer name={name} tier={tier} />
        <h1 className={styles.title}>Mon profil</h1>
        <span />
      </header>

      <main className={styles.content}>
        <section className={styles.hero}>
          <span className={styles.avatar}>{name.charAt(0).toUpperCase()}</span>
          <div>
            <h2 className={styles.name}>{name}</h2>
            <p className={styles.email}>{user.email}</p>
            <span className={p.is_active ? styles.chipOk : styles.chipBad}>
              {p.is_active ? "Compte actif" : "Compte inactif"}
            </span>
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Informations</h2>
          <ul className={styles.list}>
            {rows.map((r) => (
              <li key={r.label} className={styles.row}>
                <span className={styles.ico}><Icon name={r.icon} size={18} /></span>
                <span className={styles.rowLabel}>{r.label}</span>
                <span className={styles.rowValue}>{r.value}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Mon lien de parrainage</h2>
          <span className={styles.code}>{code}</span>
          <ReferralActions link={link} />
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Aide et informations</h2>
          <div className={styles.links}>
            {aide.map((a) => (
              <Link key={a.href} href={a.href} className={styles.link}>
                <span className={styles.linkIco}><Icon name={a.icon} size={18} /></span>
                {a.label}
              </Link>
            ))}
          </div>
        </section>

        <form action="/auth/signout" method="post">
          <button type="submit" className={styles.logout}>
            <Icon name="logout" size={18} />
            Se déconnecter
          </button>
        </form>
      </main>
    </div>
  );
}
