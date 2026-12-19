// Marché P2P : annonces ouvertes, filtres, achat, avertissement de sécurité. Traduit.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Note } from "../components/InfoPage";
import { buyFromOffer } from "./actions";
import s from "./p2p.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string; method?: string; min?: string; max?: string }> };

type Offer = {
  id: string; total: number | string; remaining: number | string; rate: number | string;
  fiat: string; payment_method: string; min_amount: number | string; seller_id: string;
};

const LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function P2P({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const nf = LOCALE[locale] ?? "fr-FR";
  const num = (v: number | string) => Number(v).toLocaleString(nf, { maximumFractionDigits: 2 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: me } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  let q = supabase
    .from("p2p_offers")
    .select("id, total, remaining, rate, fiat, payment_method, min_amount, seller_id")
    .eq("status", "open")
    .gt("remaining", 0)
    .neq("seller_id", user.id)
    .order("rate", { ascending: true })
    .limit(50);

  if (sp.method?.trim()) q = q.ilike("payment_method", `%${sp.method.trim().replace(/[%,()]/g, "")}%`);
  if (sp.min && Number(sp.min) > 0) q = q.gte("remaining", Number(sp.min));
  if (sp.max && Number(sp.max) > 0) q = q.lte("remaining", Number(sp.max));

  const { data } = await q;
  const offers = (data ?? []) as Offer[];

  return (
    <InfoPage title={t("p2p.title")} icon="coins" eyebrow={t("p2p.eyebrow")}>
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <div className={s.tabs}>
        <Link href="/p2p" className={`${s.tab} ${s.tabOn}`}>{t("p2p.tab_market")}</Link>
        <Link href="/p2p/annonces" className={s.tab}>{t("p2p.tab_mine")}</Link>
        <Link href="/p2p/transactions" className={s.tab}>{t("p2p.tab_trades")}</Link>
      </div>

      <Card title={t("p2p.filter")}>
        <form method="get" className={s.filters}>
          <input className={s.input} name="method" placeholder={t("p2p.method_ph")} defaultValue={sp.method ?? ""} />
          <input className={s.input} name="min" inputMode="decimal" placeholder={t("p2p.min_ph")} defaultValue={sp.min ?? ""} />
          <input className={s.input} name="max" inputMode="decimal" placeholder={t("p2p.max_ph")} defaultValue={sp.max ?? ""} />
          <button type="submit" className={s.searchBtn}>{t("p2p.search")}</button>
        </form>
      </Card>

      <div className={s.disclaimer}>{t("p2p.disclaimer")}</div>

      {offers.length === 0 ? (
        <Note>{t("p2p.none")}</Note>
      ) : (
        <ul className={s.list}>
          {offers.map((o) => {
            const pct = Math.min(100, ((Number(o.total) - Number(o.remaining)) / Number(o.total)) * 100);
            return (
              <li key={o.id} className={s.offer}>
                <div className={s.offerHead}>
                  <span className={s.seller}>{t("p2p.seller")}</span>
                  <span className={s.rate}>{Number(o.rate).toFixed(2)} {o.fiat} / USDT</span>
                </div>
                <div className={s.meta}>{t("p2p.pay")} : {o.payment_method} · {t("p2p.min")} {num(o.min_amount)} USDT</div>
                <div className={s.meta}>{t("p2p.avail")} : {num(o.remaining)} USDT {t("p2p.of")} {num(o.total)}</div>
                <div className={s.bar}><div className={s.fill} style={{ width: `${pct}%` }} /></div>
                <form action={buyFromOffer} className={s.buyRow}>
                  <input type="hidden" name="offer" value={o.id} />
                  <input
                    className={s.input}
                    name="amount"
                    inputMode="decimal"
                    placeholder={`${t("p2p.between")} ${num(o.min_amount)} ${t("p2p.and")} ${num(o.remaining)}`}
                    required
                  />
                  <button type="submit" className={s.buyBtn}>{t("p2p.buy")}</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </InfoPage>
  );
}
