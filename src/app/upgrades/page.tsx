import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import styles from "./upgrades.module.css";
import AppNav from "../components/AppNav";
import TierIcon from "./TierIcon";
import SplashScreen from "../components/SplashScreen";

const TIERS = [
  { name: "Gold", req: 5, reward: 2 },
  { name: "Platinum", req: 15, reward: 7.5 },
  { name: "Diamond", req: 30, reward: 15 },
  { name: "Elite", req: 200, reward: 100 },
  { name: "Master", req: 500, reward: 250 },
  { name: "Legend", req: 2000, reward: 1000 },
];

const money = (v: number) =>
  v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function Upgrades() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: me } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();

  const { data: profile } = await supabase
    .from("profiles")
    .select("direct_referrals_count, current_tier")
    .eq("id", user.id)
    .single();

  const refs = Number(profile?.direct_referrals_count ?? 0);
  const unlockedCount = TIERS.filter((t) => refs >= t.req).length;
  const nextTier = TIERS.find((t) => refs < t.req);
  const toNext = nextTier ? nextTier.req - refs : 0;

  return (
    <div className={styles.page}>
      <SplashScreen />
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.backBtn} aria-label="Retour au tableau de bord">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </Link>
        <h1 className={styles.title}>Niveaux & upgrades</h1>
        <span />
      </header>

      <main className={styles.content}>
        {/* Progression globale */}
        <section className={styles.hero}>
          <div className={styles.heroTop}>
            <div>
              <p className={styles.heroLabel}>Votre progression</p>
              <p className={styles.heroValue}>
                {refs} <span>filleul{refs > 1 ? "s" : ""} direct{refs > 1 ? "s" : ""}</span>
              </p>
            </div>
            <span className={styles.count}>{unlockedCount}/{TIERS.length}</span>
          </div>

          {/* Escalier vectoriel */}
          <svg viewBox="0 0 320 110" className={styles.ladder} aria-hidden="true">
            <defs>
              <linearGradient id="ladderGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F3E1A6" />
                <stop offset="1" stopColor="#C8A24A" />
              </linearGradient>
            </defs>
            {TIERS.map((t, i) => {
              const h = 26 + i * 14;
              const on = refs >= t.req;
              return (
                <rect
                  key={t.name}
                  x={8 + i * 51}
                  y={102 - h}
                  width={36}
                  height={h}
                  rx={9}
                  fill={on ? "url(#ladderGold)" : "#E4E8F0"}
                />
              );
            })}
          </svg>

          <p className={styles.heroHint}>
            {nextTier
              ? `Encore ${toNext} filleul${toNext > 1 ? "s" : ""} pour atteindre ${nextTier.name}.`
              : "Félicitations, vous avez atteint le palier maximum."}
          </p>
        </section>

        {/* Paliers */}
        {TIERS.map((tier) => {
          const unlocked = refs >= tier.req;
          const progress = Math.min((refs / tier.req) * 100, 100);

          return (
            <article key={tier.name} className={`${styles.tier} ${unlocked ? styles.tierOn : ""}`}>
              <div className={styles.tierTop}>
                <div className={`${styles.icon} ${unlocked ? styles.iconOn : ""}`}>
                  <TierIcon name={tier.name} unlocked={unlocked} />
                </div>
                <div className={styles.tierInfo}>
                  <h3 className={styles.tierName}>{tier.name}</h3>
                  <p className={styles.tierReq}>Objectif : {tier.req} filleuls directs</p>
                </div>
                <div className={styles.reward}>
                  <p className={`${styles.rewardVal} ${unlocked ? styles.ok : ""}`}>${money(tier.reward)}</p>
                  <p className={styles.rewardLabel}>Bonus</p>
                </div>
              </div>

              <div className={styles.bar}>
                <div className={`${styles.fill} ${unlocked ? styles.fillOn : ""}`} style={{ width: `${progress}%` }} />
              </div>

              <div className={styles.foot}>
                <span>{Math.min(refs, tier.req)} / {tier.req}</span>
                <span className={unlocked ? styles.ok : styles.muted}>
                  {unlocked ? "Débloqué ✓" : "En cours"}
                </span>
              </div>
            </article>
          );
        })}
      </main>

      <AppNav showAdmin={!!me?.is_admin} />
    </div>
  );
}
