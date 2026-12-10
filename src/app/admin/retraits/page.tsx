// Retraits à payer, historique et réglages (minimum, frais).
import AdminShell from "../AdminShell";
import styles from "../control.module.css";
import { requireAdmin, money } from "../shared";
import { approveWithdrawal, rejectWithdrawal, saveWithdrawSettings } from "./actions";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const one = (x: any) => (Array.isArray(x) ? x[0] : x);

export default async function Retraits({ searchParams }: Props) {
  const sp = await searchParams;
  const { supabase } = await requireAdmin();

  const { data: rows } = await supabase
    .from("withdrawals")
    .select("id, amount, fee, net, destination, status, tx_hash, created_at, profiles(full_name), crypto_currencies(name, network, code)")
    .order("created_at", { ascending: false })
    .limit(100);
  const list = (rows ?? []) as any[];
  const pending = list.filter((r) => r.status === "pending");

  const { data: settings } = await supabase
    .from("site_settings").select("key, value").in("key", ["withdraw_min_usd", "withdraw_fee_pct"]);
  const cfg: Record<string, string> = {};
  for (const r of settings ?? []) cfg[r.key] = r.value;

  return (
    <AdminShell title="Retraits" active="/admin/retraits" ok={sp.ok} err={sp.err}>
      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Réglages</h2>
        <form action={saveWithdrawSettings} className={styles.stack}>
          <label className={styles.field}>
            Minimum de retrait ($)
            <input className={styles.input} name="min" inputMode="decimal" defaultValue={cfg.withdraw_min_usd ?? "2"} required />
          </label>
          <label className={styles.field}>
            Frais (%)
            <input className={styles.input} name="fee" inputMode="decimal" defaultValue={cfg.withdraw_fee_pct ?? "10"} required />
          </label>
          <button type="submit" className={styles.btnPrimary}>Enregistrer</button>
        </form>
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>À payer ({pending.length})</h2>
        {pending.length === 0 && <p className={styles.muted}>Aucune demande en attente.</p>}
        {pending.map((r) => {
          const cur = one(r.crypto_currencies);
          const prof = one(r.profiles);
          return (
            <div key={r.id} className={styles.req}>
              <div className={styles.reqHead}>
                <strong>{prof?.full_name ?? "Membre"}</strong>
                <span className={styles.badge}>{cur?.name} · {cur?.network}</span>
              </div>
              <span className={styles.muted}>
                Demandé : {money(r.amount)} $ · frais {money(r.fee)} $ · <strong>à envoyer : {money(r.net)} $</strong>
              </span>
              <code className={styles.hash}>{r.destination}</code>
              <form action={approveWithdrawal} className={styles.stack}>
                <input type="hidden" name="id" value={r.id} />
                <input className={styles.input} name="tx" placeholder="Hash de votre envoi" required />
                <button type="submit" className={styles.btnOk}>Marquer comme payé</button>
              </form>
              <form action={rejectWithdrawal} className={styles.stack}>
                <input type="hidden" name="id" value={r.id} />
                <input className={styles.input} name="note" placeholder="Motif du refus (optionnel)" />
                <button type="submit" className={styles.btnBad}>Refuser et rembourser</button>
              </form>
            </div>
          );
        })}
      </section>

      <section className={styles.card}>
        <h2 className={styles.cardTitle}>Historique</h2>
        {list.length === 0 && <p className={styles.muted}>Aucune demande.</p>}
        {list.filter((r) => r.status !== "pending").map((r) => {
          const prof = one(r.profiles);
          return (
            <div key={r.id} className={styles.log}>
              <span className={styles.logAction}>{prof?.full_name ?? "Membre"} · {money(r.amount)} $ · {r.status}</span>
              {r.tx_hash && <span className={styles.mono}>{r.tx_hash}</span>}
            </div>
          );
        })}
      </section>
    </AdminShell>
  );
}
