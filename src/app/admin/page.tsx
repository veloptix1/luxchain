import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import styles from "./admin.module.css";
import { saveCurrency, approvePayment, rejectPayment } from "./actions";

const one = (x: any) => (Array.isArray(x) ? x[0] : x);

function explorer(network: string, hash: string) {
  const n = network.toLowerCase();
  const h = encodeURIComponent(hash);
  if (n.includes("bnb") || n.includes("bsc")) return `https://bscscan.com/tx/${h}`;
  if (n.includes("ethereum")) return `https://etherscan.io/tx/${h}`;
  if (n.includes("bitcoin")) return `https://mempool.space/tx/${h}`;
  if (n.includes("solana")) return `https://solscan.io/tx/${h}`;
  if (n.includes("xrp")) return `https://xrpscan.com/tx/${h}`;
  return null;
}

function CurrencyForm({ c }: { c?: any }) {
  return (
    <form action={saveCurrency} className={styles.cur}>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className={styles.row2}>
        <label className={styles.field}>Code
          <input className={styles.input} name="code" defaultValue={c?.code ?? ""} required />
        </label>
        <label className={styles.field}>Nom
          <input className={styles.input} name="name" defaultValue={c?.name ?? ""} required />
        </label>
      </div>
      <label className={styles.field}>Réseau
        <input className={styles.input} name="network" defaultValue={c?.network ?? ""} required />
      </label>
      <label className={styles.field}>Adresse de réception
        <input className={styles.input} name="address" defaultValue={c?.address ?? ""} placeholder="Adresse publique" />
      </label>
      <label className={styles.field}>Mémo / destination tag (optionnel)
        <input className={styles.input} name="memo" defaultValue={c?.memo ?? ""} />
      </label>
      <label className={styles.field}>Explication pour l’utilisateur
        <textarea className={styles.input} name="explanation" rows={3} defaultValue={c?.explanation ?? ""} />
      </label>
      <div className={styles.row2}>
        <label className={styles.field}>Ordre
          <input className={styles.input} name="sort_order" type="number" defaultValue={c?.sort_order ?? 0} />
        </label>
        <label className={styles.check}>
          <input type="checkbox" name="is_active" defaultChecked={c ? c.is_active : true} />
          Active
        </label>
      </div>
      <button type="submit" className={styles.btnPrimary}>{c ? "Enregistrer" : "Ajouter la devise"}</button>
    </form>
  );
}

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase.from("profiles").select("is_admin").eq("id", user.id).single();
  // 403 : utilisateur connecté mais sans droits admin
  if (!me?.is_admin) redirect("/acces-refuse");

  const { data: currencies } = await supabase.from("crypto_currencies").select("*").order("sort_order");
  const { data: pending } = await supabase
    .from("payment_requests")
    .select("id, tx_hash, created_at, profiles(full_name), crypto_currencies(name, network)")
    .eq("status", "pending")
    .order("created_at");

  const list = (pending ?? []) as any[];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/dashboard" className={styles.back} aria-label="Retour">←</Link>
        <h1 className={styles.title}>Administration</h1>
        <span />
      </header>

      <main className={styles.content}>
        {/* Messages de retour des actions (succès ou erreur) */}
        {sp.ok && <div className={styles.okMsg} role="status">{sp.ok}</div>}
        {sp.err && <div className={styles.errMsg} role="alert">{sp.err}</div>}
        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Paiements en attente ({list.length})</h2>
          {list.length === 0 && <p className={styles.muted}>Aucune demande à traiter.</p>}

          {list.map((p) => {
            const cur = one(p.crypto_currencies);
            const prof = one(p.profiles);
            const url = explorer(cur?.network ?? "", p.tx_hash);
            return (
              <div key={p.id} className={styles.req}>
                <div className={styles.reqHead}>
                  <strong>{prof?.full_name ?? "Utilisateur"}</strong>
                  <span className={styles.badge}>{cur?.name} · {cur?.network}</span>
                </div>
                <code className={styles.hash}>{p.tx_hash}</code>
                <div className={styles.date}>{new Date(p.created_at).toLocaleString("fr-FR")}</div>
                {url && (
                  <a href={url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    Vérifier sur l’explorateur ↗
                  </a>
                )}
                <div className={styles.btns}>
                  <form action={approvePayment}>
                    <input type="hidden" name="id" value={p.id} />
                    <button type="submit" className={styles.ok}>Approuver et activer</button>
                  </form>
                  <form action={rejectPayment} className={styles.rejectForm}>
                    <input type="hidden" name="id" value={p.id} />
                    <input className={styles.input} name="note" placeholder="Motif (optionnel)" />
                    <button type="submit" className={styles.bad}>Refuser</button>
                  </form>
                </div>
              </div>
            );
          })}
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>Devises et adresses</h2>
          <p className={styles.muted}>
            Une devise n’apparaît aux utilisateurs que si elle est active et qu’une adresse est renseignée.
          </p>

          <details className={styles.details}>
            <summary>Ajouter une devise</summary>
            <CurrencyForm />
          </details>

          {(currencies ?? []).map((c) => (
            <details key={c.id} className={styles.details}>
              <summary>
                <span>{c.name} · {c.network}</span>
                <span className={c.is_active && c.address ? styles.on : styles.off}>
                  {c.is_active && c.address ? "Visible" : "Masquée"}
                </span>
              </summary>
              <CurrencyForm c={c} />
            </details>
          ))}
        </section>
      </main>
    </div>
  );
}
