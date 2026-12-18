// Profil : informations du compte, parrainage, aide et déconnexion. Textes traduits.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import AppNav from "../components/AppNav";
import Icon, { type IconName } from "../components/icons";
import MenuDrawer from "../dashboard/MenuDrawer";
import ReferralActions from "../dashboard/ReferralActions";
import { rankFor } from "@/lib/rank";
import styles from "./profil.module.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://luxchain-prod.vercel.app";

const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function Profil() {
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const dateLocale = DATE_LOCALE[locale] ?? "fr-FR";
  const money = (v: number | string | null) =>
    Number(v ?? 0).toLocaleString(dateLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!p?.is_active) redirect("/activer");

  const { data: ranksRaw } = await supabase.from("ranks").select("name, referrals_required").order("level");
  const direct = Number(p.direct_referrals_count ?? 0);
  const tier: string = rankFor(ranksRaw, direct) ?? p.current_tier ?? "Bronze";

  const name: string = p.full_name || user.email?.split("@")[0] || t("nav.user");
  const code: string = p.referral_code || "LUXCHAIN";
  const link = `${SITE_URL}/inscription?ref=${code}`;

  const joined = new Date(user.created_at).toLocaleDateString(dateLocale, {
    day: "numeric", month: "long", year: "numeric",
  });

  const rows: { label: string; value: string; icon: IconName }[] = [
    { label: t("prof.email"), value: user.email ?? "—", icon: "mail" },
    { label: t("prof.rank"), value: tier, icon: "upgrade" },
    { label: t("prof.direct"), value: String(direct), icon: "network" },
    { label: t("prof.balance"), value: `$${money(p.balance)}`, icon: "coins" },
    { label: t("prof.since"), value: joined, icon: "calendar" },
  ];

  const aide: { href: string; label: string; icon: IconName }[] = [
    { href: "/support", label: t("prof.contact_support"), icon: "support" },
    { href: "/faq", label: t("prof.faq"), icon: "faq" },
    { href: "/conditions", label: t("prof.terms"), icon: "file" },
    { href: "/confidentialite", label: t("prof.privacy"), icon: "shield" },
  ];

  return (
    <div className={styles.page}>
      <AppNav showAdmin={!!p.is_admin} />

      <header className={styles.top}>
        <MenuDrawer name={name} tier={tier} />
        <h1 className={styles.title}>{t("prof.title")}</h1>
        <span />
      </header>

      <main className={styles.content}>
        <section className={styles.hero}>
          <span className={styles.avatar}>{name.charAt(0).toUpperCase()}</span>
          <div>
            <h2 className={styles.name}>{name}</h2>
            <p className={styles.email}>{user.email}</p>
            <span className={p.is_active ? styles.chipOk : styles.chipBad}>
              {p.is_active ? t("dash.active_account") : t("dash.inactive_account")}
            </span>
          </div>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{t("prof.info")}</h2>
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
          <h2 className={styles.cardTitle}>{t("dash.referral")}</h2>
          <span className={styles.code}>{code}</span>
          <ReferralActions link={link} />
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{t("prof.help")}</h2>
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
            {t("nav.logout")}
          </button>
        </form>
      </main>
    </div>
  );
}
