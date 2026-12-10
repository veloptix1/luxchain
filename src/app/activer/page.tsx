// Page d'activation : statut du compte et performances si actif, formulaire de paiement sinon.
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import styles from "./activer.module.css";
import perf from "./perf.module.css";
import ActivationClient, { type Currency, type PaymentItem } from "./ActivationClient";

const money = (v: number | string | null) =>
  Number(v ?? 0).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const dateFr = (v: string | null) =>
  v ? new Date(v).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—";

export default async function Activer() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, is_active, activated_at, balance, direct_referrals_count, current_tier")
    .eq("id", user.id)
    .single();

  const firstName = (profile?.full_name ?? user.email ?? "").split(/[ @]/)[0];
  const header = (
    <header className={styles.header}>
      <span className={styles.brand}>Lux<i>Chain</i></span>
      <form action="/auth/signout" method="post">
        <button type="submit" className={styles.logout}>Se déconnecter</button>
      </form>
    </header>
  );

  // Compte actif : statut et performances
  if (profile?.is_active) {
    const [{ data: gains }, { data: mining }, { count: minage }] = await Promise.all([
      supabase.from("commissions").select("kind, amount").eq("user_id", user.id),
      supabase.from("mining_sessions").select("reward").eq("user_id", user.id),
      supabase.from("mining_sessions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);

    const totalGains = (gains ?? [])
      .filter((g: any) => g.kind !== "retrait" && g.kind !== "remboursement")
      .reduce((a: number, g: any) => a + Number(g.amount), 0);
    const parrainage = (gains ?? [])
      .filter((g: any) => g.kind === "niveau" || g.kind === "palier")
      .reduce((a: number, g: any) => a + Number(g.amount), 0);
    const totalMinage = (mining ?? []).reduce((a: number, m: any) => a + Number(m.reward), 0);

    return (
      <div className={styles.page}>
        {header}
        <main className={styles.content}>
          <section className={perf.wrap}>
            <div className={`${perf.statusCard} ${perf.statusOn}`}>
              <span className={perf.statusLabel}>Statut</span>
              <span className={perf.statusTitle}>Compte activé</span>
              <span className={perf.statusText}>Activé le {dateFr(profile.activated_at)}</span>
            </div>

            <div className={perf.grid}>
              <div className={perf.kpi}>
                <span className={perf.kpiLabel}>Filleuls directs</span>
                <span className={perf.kpiValue}>{profile.direct_referrals_count ?? 0}</span>
              </div>
              <div className={perf.kpi}>
                <span className={perf.kpiLabel}>Palier</span>
                <span className={perf.kpiValue}>{profile.current_tier ?? "Membre"}</span>
              </div>
              <div className={perf.kpi}>
                <span className={perf.kpiLabel}>Gains de parrainage</span>
                <span className={perf.kpiValue}>${money(parrainage)}</span>
              </div>
              <div className={perf.kpi}>
                <span className={perf.kpiLabel}>Solde disponible</span>
                <span className={perf.kpiValue}>${money(profile.balance)}</span>
              </div>
              <div className={perf.kpi}>
                <span className={perf.kpiLabel}>Jours de minage</span>
                <span className={perf.kpiValue}>{minage ?? 0}</span>
              </div>
              <div className={perf.kpi}>
                <span className={perf.kpiLabel}>Total gagné</span>
                <span className={perf.kpiValue}>${money(totalGains + totalMinage)}</span>
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  // Compte non activé : rappel et formulaire de paiement
  const { data: currencies } = await supabase
    .from("crypto_currencies")
    .select("id, code, name, network, memo, explanation")
    .eq("is_active", true)
    .neq("address", "")
    .not("address", "is", null)
    .order("sort_order");

  const { data: history } = await supabase
    .from("payment_requests")
    .select("id, status, tx_hash, created_at, crypto_currencies(name)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  const list: Currency[] = (currencies ?? []).map((c: any) => ({
    id: c.id, code: c.code, name: c.name, network: c.network,
    memo: c.memo, explanation: c.explanation,
  }));

  const requests: PaymentItem[] = (history ?? []).map((h: any) => {
    const cur = Array.isArray(h.crypto_currencies) ? h.crypto_currencies[0] : h.crypto_currencies;
    return { id: h.id, status: h.status, tx: h.tx_hash, currency: cur?.name ?? "Devise", date: h.created_at };
  });

  return (
    <div className={styles.page}>
      {header}
      <main className={styles.content}>
        <section className={styles.intro}>
          <p className={styles.hello}>Bonjour{firstName ? `, ${firstName}` : ""}</p>
          <h1 className={styles.title}>Activez votre compte</h1>
          <p className={styles.sub}>
            Choisissez la monnaie de votre paiement, envoyez le montant, puis confirmez avec le hash de votre transaction. L’administrateur vérifiera le paiement avant d’activer votre accès.
          </p>
        </section>
        <ActivationClient currencies={list} history={requests} />
      </main>
    </div>
  );
}
