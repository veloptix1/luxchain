// Retrait : solde, règles (minimum, frais), demande et historique. Traduit, compatible mode sombre.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card } from "../components/InfoPage";
import { requestWithdrawal } from "./actions";
import s from "./retrait.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function Retrait({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const nf = LOCALE[locale] ?? "fr-FR";
  const money = (v: number | string) =>
    Number(v).toLocaleString(nf, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const STATUS: Record<string, string> = {
    pending: t("wd.pending"), approved: t("wd.approved"), paid: t("wd.paid"), rejected: t("wd.rejected"),
  };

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
    .from("withdrawals").select("id, amount, net, status, created_at")
    .eq("user_id", user.id).order("created_at", { ascending: false }).limit(10);

  const balance = Number(me.balance ?? 0);

  return (
    <InfoPage title={t("wd.title")} icon="coins" eyebrow={t("wd.eyebrow")}>
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <section className={s.card}>
        <span className={s.ruleLabel}>{t("wd.balance")}</span>
        <div className={s.solde}><span>$</span>{money(balance)}</div>
        <div className={s.rules}>
          <div className={s.rule}>
            <span className={s.ruleLabel}>{t("wd.minimum")}</span>
            <span className={s.ruleValue}>{money(min)} $</span>
          </div>
          <div className={s.rule}>
            <span className={s.ruleLabel}>{t("wd.fees")}</span>
            <span className={s.ruleValue}>{fee} %</span>
          </div>
        </div>
        <p className={s.hint}>{t("wd.fees_text")}</p>
      </section>

      <section className={s.card}>
        <h2 className={s.title}>{t("wd.request")}</h2>
        {balance < min ? (
          <p className={s.warn}>{t("wd.below_min")} {money(min)} $.</p>
        ) : (
          <form action={requestWithdrawal} className={s.form}>
            <label className={s.field}>
              {t("wd.currency")}
              <select className={s.select} name="currency" required defaultValue={currencies?.[0]?.id}>
                {(currencies ?? []).map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name} · {c.network}</option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              {t("wd.address")}
              <input className={s.input} name="address" required autoComplete="off" spellCheck={false} placeholder={t("wd.address_ph")} />
              <span className={s.hint}>{t("wd.address_warn")}</span>
            </label>
            <label className={s.field}>
              {t("wd.amount")}
              <input className={s.input} name="amount" inputMode="decimal" required placeholder={`${t("wd.minimum")} ${money(min)}`} />
              <span className={s.hint}>{t("wd.amount_hint")} {fee} %.</span>
            </label>
            <button type="submit" className={s.btn}>{t("wd.submit")}</button>
          </form>
        )}
      </section>

      {(demandes ?? []).length > 0 && (
        <Card title={t("wd.recent")}>
          {(demandes ?? []).map((d: any) => (
            <div key={d.id} className={s.row}>
              <span className={s.rowText}>
                {money(d.amount)} $ <span className={s.muted}>({t("wd.received")} {money(d.net)} $)</span>
              </span>
              <span className={s.status}>{STATUS[d.status] ?? d.status}</span>
            </div>
          ))}
        </Card>
      )}
    </InfoPage>
  );
}
