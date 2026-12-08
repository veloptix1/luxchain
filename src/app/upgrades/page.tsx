import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import styles from "./upgrades.module.css";

const TIERS = [
  { name: "Gold", req: 5, reward: 2, icon: "🥇" },
  { name: "Platinum", req: 15, reward: 7.5, icon: "💎" },
  { name: "Diamond", req: 30, reward: 15, icon: "💠" },
  { name: "Elite", req: 200, reward: 100, icon: "👑" },
  { name: "Master", req: 500, reward: 250, icon: "🏆" },
  { name: "Legend", req: 2000, reward: 1000, icon: "🌟" },
];

export default async function Upgrades() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("direct_referrals_count")
    .eq("id", user.id)
    .single();

  const refs = profile?.direct_referrals_count || 0;

  return (
    <div className={styles.upgrades}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.backBtn}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <h1 className={styles.title}>Niveaux & Upgrades</h1>
      </header>

      <main className={styles.content}>
        <div className={styles.progressCard}>
          <p className={styles.progressLabel}>Votre progression</p>
          <h2 className={styles.progressValue}>{refs} <span>filleuls directs</span></h2>
        </div>

        {TIERS.map((tier) => {
          const isUnlocked = refs >= tier.req;
          const progress = Math.min((refs / tier.req) * 100, 100);

          return (
            <div key={tier.name} className={`${styles.tierCard} ${isUnlocked ? styles.unlocked : ''}`}>
              <div className={styles.tierHeader}>
                <div className={styles.tierLeft}>
                  <div className={`${styles.tierIcon} ${isUnlocked ? styles.iconUnlocked : ''}`}>
                    {tier.icon}
                  </div>
                  <div>
                    <h3 className={`${styles.tierName} ${isUnlocked ? styles.nameUnlocked : ''}`}>{tier.name}</h3>
                    <p className={styles.tierReq}>Objectif : {tier.req} filleuls</p>
                  </div>
                </div>
                <div className={styles.tierRight}>
                  <p className={`${styles.tierReward} ${isUnlocked ? styles.rewardUnlocked : styles.rewardLocked}`}>${tier.reward}</p>
                  <p className={styles.tierBonusLabel}>Bonus</p>
                </div>
              </div>

              <div className={styles.progressBarBg}>
                <div className={`${styles.progressBarFill} ${isUnlocked ? styles.fillUnlocked : styles.fillLocked}`} style={{ width: `${progress}%` }}></div>
              </div>
              
              <div className={styles.tierFooter}>
                <span>{refs} / {tier.req}</span>
                <span className={isUnlocked ? styles.statusUnlocked : ''}>{isUnlocked ? 'Débloqué ✓' : 'En cours'}</span>
              </div>
            </div>
          );
        })}
      </main>

      <nav className={styles.nav}>
        <Link href="/dashboard" className={styles.navItem}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          Accueil
        </Link>
        <Link href="/reseau" className={styles.navItem}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Réseau
        </Link>
        <Link href="/upgrades" className={`${styles.navItem} ${styles.navActive}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          Upgrades
        </Link>
        <Link href="/profil" className={styles.navItem}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>
          Profil
        </Link>
      </nav>
    </div>
  );
}
