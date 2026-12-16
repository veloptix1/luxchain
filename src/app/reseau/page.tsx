import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import styles from "./reseau.module.css";
import AppNav from "../components/AppNav";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";

type Member = {
  member_id: string;
  full_name: string | null;
  level: number;
  joined_at: string;
  is_active: boolean;
  commission_earned: number | string | null;
};


const money = (v: number) =>
  v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function Reseau() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const dateLocale = ({ fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" } as Record<string, string>)[locale] ?? "fr-FR";
  const { data: me } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();

  const { data } = await supabase.rpc("get_network_tree", { user_id: user.id });
  const members: Member[] = (data ?? []) as Member[];

  const { data: lv } = await supabase.from("commission_levels").select("level, label, rate").order("level");
  const LEVELS = (lv ?? []).map((r: any) => ({
    lvl: Number(r.level),
    name: String(r.label),
    sub: t("net.level_sub"),
    commission: Number(r.rate),
  }));

  const total = members.reduce((acc, m) => acc + Number(m.commission_earned ?? 0), 0);
  const activeCount = members.filter((m) => m.is_active).length;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.backBtn} aria-label="Retour au tableau de bord">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
        <h1 className={styles.title}>{t("net.title")}</h1>
        <span />
      </header>

      <main className={styles.content}>
        <section className={styles.hero}>
          <p className={styles.heroLabel}>{t("net.total")}</p>
          <p className={styles.heroAmount}>
            <span>$</span>{money(total)}
          </p>
          <div className={styles.statRow}>
            <div className={styles.stat}>
              <span className={styles.statLabel}>{t("net.members_stat")}</span>
              <span className={styles.statValue}>{members.length}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statLabel}>{t("net.active_stat")}</span>
              <span className={`${styles.statValue} ${styles.ok}`}>{activeCount}</span>
            </div>
          </div>
        </section>

        {LEVELS.map((level) => {
          const list = members.filter((m) => Number(m.level) === level.lvl);
          const earned = list.reduce((acc, m) => acc + Number(m.commission_earned ?? 0), 0);

          return (
            <section key={level.lvl} className={styles.section}>
              <div className={styles.secHead}>
                <span className={styles.badge}>{level.lvl}</span>
                <div className={styles.secInfo}>
                  <h2 className={styles.secTitle}>{level.name}</h2>
                  <p className={styles.secSub}>
                    {level.sub} · ${level.commission.toFixed(2)} {t("net.per_active")}
                  </p>
                </div>
                <div className={styles.secRight}>
                  <p className={styles.secEarned}>+${money(earned)}</p>
                  <p className={styles.secCount}>{list.length} {list.length > 1 ? t("net.member_many") : t("net.member_one")}</p>
                </div>
              </div>

              {list.length === 0 ? (
                <div className={styles.empty}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="9" cy="7" r="4" />
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  </svg>
                  <span>{t("net.empty")}</span>
                </div>
              ) : (
                <ul className={styles.list}>
                  {list.map((m) => (
                    <li key={m.member_id} className={styles.row}>
                      <div className={styles.rowLeft}>
                        <span className={`${styles.avatar} ${m.is_active ? styles.avatarOn : styles.avatarOff}`}>
                          {m.full_name?.charAt(0).toUpperCase() || "?"}
                        </span>
                        <div className={styles.rowInfo}>
                          <p className={styles.name}>{m.full_name || t("net.member_one")}</p>
                          <p className={styles.date}>
                            {t("net.joined")} {new Date(m.joined_at).toLocaleDateString(dateLocale)}
                          </p>
                        </div>
                      </div>
                      <div className={styles.rowRight}>
                        <p className={`${styles.gain} ${m.is_active ? styles.ok : styles.muted}`}>
                          {m.is_active ? `+$${money(Number(m.commission_earned ?? 0))}` : t("net.pending")}
                        </p>
                        <span className={`${styles.pill} ${m.is_active ? styles.pillOn : styles.pillOff}`}>
                          {m.is_active ? t("net.active") : t("net.inactive")}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </main>

      <AppNav showAdmin={!!me?.is_admin} />
    </div>
  );
}
