// Page de retrait : solde, règles (minimum, frais), formulaire et demandes en cours.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card } from "../components/InfoPage";
import { requestWithdrawal } from "./actions";
import s from "./retrait.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const money = (v: number | string) =>
  Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const STATUS: Record<string, string> = {
  pending: "En attente", approved: "Validé", paid: "Payé", rejected: "Refusé",
};

export default async function Retrait({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase.from("profiles").select("balance, is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  const { data: settings } = await supabase
    .from("site_settings").select("key, value").in("key", ["withdraw_min_usd", "withdraw_fee_pct"]);
  const cfg: Record<string, string> = {};
  for (const r of settings ?? []) cfg[r.key] = r.value;
  const min = Number(cfg.withdraw_min_usd ?? 2);
  const fee = Number(cfg.withdraw_fee_pct ?? 10);

  const { data: currencies } = await supabase
    .from("crypto_currencies").select("id, code, name, network")
    .eq("is_active", true).order("sort_order");

  const { data: demandes } = await supabase
    .from("withdrawals").select("id, amount, fee, net, status, created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false }).limit(10);

  const balance = Number(me.balance ?? 0);

  return (
    <InfoPage title="Retrait" icon="coins" eyebrow="Retirer mes gains">
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <section className={s.card}>
        <span className={s.ruleLabel}>Solde disponible</span>
        <div className={s.solde}><span>$</span>{money(balance)}</div>
        <div className={s.rules}>
          <div className={s.rule}>
            <span className={s.ruleLabel}>Minimum</span>
            <span className={s.ruleValue}>{money(min)} $</span>
          </div>
          <div className={s.rule}>
            <span className={s.ruleLabel}>Frais</span>
            <span className={s.ruleValue}>{fee} %</span>
          </div>
        </div>
        <p className={s.hint}>Les frais sont déduits du montant demandé. Vous recevez le montant moins les frais.</p>
      </section>

      <section className={s.card}>
        <h2 style={{ fontSize: 16, fontWeight: 800, color: "#0b1b3a" }}>Demande de retrait</h2>

        {balance < min ? (
          <p className={s.warn}>Votre solde est inférieur au minimum de {money(min)} $. Continuez à gagner pour pouvoir retirer.</p>
        ) : (
          <form action={requestWithdrawal} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label className={s.field}>
              Devise à recevoir
              <select className={s.select} name="currency" required defaultValue={currencies?.[0]?.id}>
                {(currencies ?? []).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name} · {c.network}</option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              Votre adresse de réception
              <input className={s.input} name="address" required autoComplete="off" spellCheck={false} placeholder="Adresse de votre portefeuille" />
              <span className={s.hint}>Vérifiez-la attentivement : un envoi vers une mauvaise adresse ou un mauvais réseau ne peut pas être annulé.</span>
            </label>
            <label className={s.field}>
              Montant demandé ($)
              <input className={s.input} name="amount" inputMode="decimal" required placeholder={`Minimum ${money(min)}`} />
              <span className={s.hint}>Vous recevrez ce montant moins {fee} % de frais.</span>
            </label>
            <button type="submit" className={s.btn}>Demander le retrait</button>
          </form>
        )}
      </section>

      {(demandes ?? []).length > 0 && (
        <Card title="Mes demandes récentes">
          {(demandes ?? []).map((d: any) => (
            <div key={d.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "10px 0", borderBottom: "1px solid #e4e8f0" }}>
              <span style={{ fontSize: 14, fontWeight: 700, color: "#0b1b3a" }}>
                {money(d.amount)} $ <span style={{ fontWeight: 500, color: "#64748b" }}>(reçu {money(d.net)} $)</span>
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>{STATUS[d.status] ?? d.status}</span>
            </div>
          ))}
        </Card>
      )}
    </InfoPage>
  );
}
