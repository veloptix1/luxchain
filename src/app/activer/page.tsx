import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import styles from "./activer.module.css";
import ActivationClient, { type Currency, type PaymentItem } from "./ActivationClient";

export default async function Activer() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, is_active")
    .eq("id", user.id)
    .single();

  if (profile?.is_active) redirect("/dashboard");

  const { data: currencies } = await supabase
    .from("crypto_currencies")
    .select("id, code, name, network, address, memo, explanation")
    .eq("is_active", true)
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
    address: c.address, memo: c.memo, explanation: c.explanation,
  }));

  const requests: PaymentItem[] = (history ?? []).map((h: any) => {
    const cur = Array.isArray(h.crypto_currencies) ? h.crypto_currencies[0] : h.crypto_currencies;
    return {
      id: h.id,
      status: h.status,
      tx: h.tx_hash,
      currency: cur?.name ?? "Devise",
      date: h.created_at,
    };
  });

  const firstName = (profile?.full_name ?? user.email ?? "").split(/[ @]/)[0];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>Lux<i>Chain</i></span>
        <form action="/auth/signout" method="post">
          <button type="submit" className={styles.logout}>Se déconnecter</button>
        </form>
      </header>

      <main className={styles.content}>
        <section className={styles.intro}>
          <p className={styles.hello}>Bonjour{firstName ? `, ${firstName}` : ""}</p>
          <h1 className={styles.title}>Activez votre compte</h1>
          <p className={styles.sub}>
            Choisissez la monnaie de votre paiement, envoyez le montant à l’adresse indiquée, puis confirmez avec le hash de votre transaction. L’administrateur vérifiera le paiement avant d’activer votre accès au tableau de bord.
          </p>
        </section>

        <ActivationClient currencies={list} history={requests} />
      </main>
    </div>
  );
}
