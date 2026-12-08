import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import styles from "./reseau.module.css";

export default async function Reseau() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: tree } = await supabase.rpc('get_network_tree', { user_id: user.id });

  const levels = [1, 2, 3];
  const levelNames: Record<number, string> = { 1: "Niveau 1 (Direct)", 2: "Niveau 2", 3: "Niveau 3" };
  const levelCommissions: Record<number, number> = { 1: 1.50, 2: 1.00, 3: 0.50 };

  const totalGains = tree?.reduce((acc: number, item: any) => acc + Number(item.commission_earned), 0) || 0;

  return (
    <div className={styles.reseau}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.backBtn}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </Link>
        <h1 className={styles.title}>Mon Réseau</h1>
      </header>

      <main className={styles.content}>
        <div className={styles.totalCard}>
          <p className={styles.totalLabel}>Total des gains réseau</p>
          <h2 className={styles.totalAmount}><span>$</span>{totalGains.toFixed(2)}</h2>
        </div>

        {levels.map((lvl) => {
          const levelMembers = tree?.filter((t: any) => t.level === lvl) || [];
          const totalEarned = levelMembers.reduce((acc: number, item: any) => acc + Number(item.commission_earned), 0);

          return (
            <div key={lvl} className={styles.levelSection}>
              <div className={styles.levelHeader}>
                <div>
                  <h3 className={styles.levelTitle}>{levelNames[lvl]}</h3>
                  <p className={styles.levelSub}>Commission : ${levelCommissions[lvl].toFixed(2)} / membre actif</p>
                </div>
                <div className={styles.levelEarned}>
                  <p className={styles.earnedVal}>+${totalEarned.toFixed(2)}</p>
                  <p className={styles.earnedCount}>{levelMembers.length} membre(s)</p>
                </div>
              </div>

              {levelMembers.length === 0 ? (
                <div className={styles.emptyLevel}>Aucun membre à ce niveau pour l'instant.</div>
              ) : (
                <div className={styles.memberList}>
                  {levelMembers.map((member: any) => (
                    <div key={member.member_id} className={styles.memberItem}>
                      <div className={styles.memberLeft}>
                        <div className={`${styles.memberAvatar} ${member.is_active ? styles.activeAvatar : styles.inactiveAvatar}`}>
                          {member.full_name?.charAt(0).toUpperCase() || "?"}
                        </div>
                        <div>
                          <p className={styles.memberName}>{member.full_name}</p>
                          <p className={styles.memberDate}>Inscrit le {new Date(member.joined_at).toLocaleDateString("fr-FR")}</p>
                        </div>
                      </div>
                      <div className={styles.memberRight}>
                        <p className={`${styles.memberGain} ${member.is_active ? styles.activeGain : styles.inactiveGain}`}>
                          {member.is_active ? `+$${Number(member.commission_earned).toFixed(2)}` : "En attente"}
                        </p>
                        <span className={`${styles.memberStatus} ${member.is_active ? styles.activeStatus : styles.inactiveStatus}`}>
                          {member.is_active ? "Actif" : "Inactif"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </main>

      <nav className={styles.nav}>
        <Link href="/dashboard" className={styles.navItem}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
          Accueil
        </Link>
        <Link href="/reseau" className={`${styles.navItem} ${styles.navActive}`}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Réseau
        </Link>
        <Link href="/upgrades" className={styles.navItem}>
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
