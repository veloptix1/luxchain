import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import styles from "./dashboard.module.css";
import ReferralActions from "./ReferralActions";
import MenuDrawer from "./MenuDrawer";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://luxchain-prod.vercel.app";

const money = (v: number) =>
  v.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function Dashboard() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile?.is_active) redirect("/activer");

  if (!profile?.is_active) redirect("/activer");

  const fullName: string = profile?.full_name || user.email?.split("@")[0] || "Utilisateur";
  const firstName = fullName.split(" ")[0];
  const balance = Number(profile?.balance ?? 0);
  const directRefs = Number(profile?.direct_referrals_count ?? 0);
  const currentTier: string = profile?.current_tier || "Membre";
  const isActive = Boolean(profile?.is_active);
  const referralCode: string = profile?.referral_code || "LUXCHAIN";
  const referralLink = `${SITE_URL}/inscription?ref=${referralCode}`;

  return (
    <div className={styles.dash}>
      {/* Écran de chargement */}
      <div className={styles.splash} aria-hidden="true">
        <div className={styles.spLogo}>
          <span className={styles.spRing} />
          <span className={`${styles.spRing} ${styles.spRingB}`} />
          <svg className={styles.spArc} viewBox="0 0 140 140">
            <circle cx="70" cy="70" r="66" fill="none" stroke="#C8A24A" strokeWidth="3" strokeLinecap="round" strokeDasharray="95 330" />
          </svg>
          <svg className={styles.spMark} viewBox="0 0 64 64">
            <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round" />
            <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
              <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5" />
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9" />
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5" />
            </g>
          </svg>
        </div>
        <div className={styles.spWord}>Lux<i>Chain</i></div>
        <div className={styles.spTag}>Tableau de bord sécurisé</div>
        <div className={styles.spBar}><i /></div>
      </div>

      {/* En-tête : burger à gauche, logo au centre, notifications à droite */}
      <header className={styles.header}>
        <MenuDrawer name={fullName} tier={currentTier} />

        <Link href="/dashboard" className={styles.brand} aria-label="LuxChain, accueil">
          <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
            <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round" />
            <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
              <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5" />
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9" />
              <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5" />
            </g>
          </svg>
          <span>Lux<i>Chain</i></span>
        </Link>

        <button type="button" className={styles.bell} aria-label="Notifications">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>
      </header>

      <main className={styles.content}>
        {/* Salutation */}
        <section className={styles.greet}>
          <div className={styles.hello}>Bonjour, {firstName}</div>
          <h1 className={styles.title}>Votre tableau de bord</h1>
        </section>

        {/* Carte solde */}
        <section className={styles.hero}>
          <div className={styles.heroTop}>
            <span className={styles.heroLabel}>Solde disponible</span>
            <span className={isActive ? styles.chipOk : styles.chipOff}>
              <i />{isActive ? "Compte actif" : "Compte inactif"}
            </span>
          </div>
          <div className={styles.amount}>
            <span>$</span>{money(balance)}
          </div>

          <div className={styles.actions}>
            <Link href="/activer" className={styles.action}>
              <span className={`${styles.actionIco} ${styles.actionPrimary}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" /></svg>
              </span>
              Activer
            </Link>
            <button type="button" className={styles.action}>
              <span className={styles.actionIco}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5" /><path d="m5 12 7-7 7 7" /></svg>
              </span>
              Retrait
            </button>
            <button type="button" className={styles.action}>
              <span className={styles.actionIco}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="7" r="4" /><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><path d="M19 8v6M22 11h-6" /></svg>
              </span>
              Inviter
            </button>
            <button type="button" className={styles.action}>
              <span className={styles.actionIco}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 7v5l3 2" /></svg>
              </span>
              Historique
            </button>
          </div>
        </section>

        {/* Statistiques */}
        <section className={styles.grid}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Réseau direct</div>
            <div className={styles.statValue}>
              {directRefs}
              <span>filleul{directRefs > 1 ? "s" : ""}</span>
            </div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Statut</div>
            <div className={`${styles.statValue} ${isActive ? styles.ok : styles.bad}`}>
              {isActive ? "Actif" : "Inactif"}
            </div>
          </div>
        </section>

        {/* Parrainage */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Mon lien de parrainage</div>
          <p className={styles.cardText}>Partagez ce lien pour inviter votre réseau et faire grandir vos gains.</p>
          <div className={styles.refCode}>{referralCode}</div>
          <input className={styles.refInput} type="text" readOnly value={referralLink} aria-label="Lien de parrainage" />
          <ReferralActions link={referralLink} />
        </section>

        {/* Activité */}
        <section className={styles.card}>
          <div className={styles.cardTitle}>Activité récente</div>
          <div className={styles.empty}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
            <span>Vos opérations apparaîtront ici.</span>
          </div>
        </section>
      </main>

      {/* Navigation basse */}
      <nav className={styles.nav} aria-label="Navigation principale">
        <Link href="/dashboard" className={`${styles.navItem} ${styles.navActive}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></svg>
          Accueil
        </Link>
        <Link href="/reseau" className={styles.navItem}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
          Réseau
        </Link>
        <Link href="/upgrades" className={styles.navItem}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
          Upgrades
        </Link>
        <Link href="/profil" className={styles.navItem}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
          Profil
        </Link>
      </nav>
    </div>
  );
}
