// Mes annonces P2P : créer, suivre le restant, annuler. Traduit.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Note } from "../../components/InfoPage";
import { createOffer, cancelOffer } from "./actions";
import s from "../p2p.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type Offer = {
  id: string; total: number | string; remaining: number | string; rate: number | string;
  fiat: string; payment_method: string; min_amount: number | string; status: string; created_at: string;
};

const LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function MesAnnonces({ searchParams }: Props) {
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

  const { data } = await supabase
    .from("p2p_offers")
    .select("id, total, remaining, rate, fiat, payment_method, min_amount, status, created_at")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  const offers = (data ?? []) as Offer[];

  return (
    <InfoPage title={t("p2p.tab_mine")} icon="coins" eyebrow={t("p2p.tab_mine")}>
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <div className={s.tabs}>
        <Link href="/p2p" className={s.tab}>{t("p2p.tab_market")}</Link>
        <Link href="/p2p/annonces" className={`${s.tab} ${s.tabOn}`}>{t("p2p.tab_mine")}</Link>
        <Link href="/p2p/transactions" className={s.tab}>{t("p2p.tab_trades")}</Link>
      </div>

      <Card title={t("p2p.publish_title")}>
        <form action={createOffer} className={s.filters}>
          <input className={s.input} name="total" inputMode="decimal" placeholder={t("p2p.total_ph")} required />
          <input className={s.input} name="rate" inputMode="decimal" placeholder={t("p2p.rate_ph")} required />
          <input className={s.input} name="fiat" placeholder={t("p2p.fiat_ph")} defaultValue="USD" />
          <input className={s.input} name="min" inputMode="decimal" placeholder={t("p2p.min_buy_ph")} defaultValue="1" />
          <input className={s.input} name="method" placeholder={t("p2p.method_ex")} required style={{ gridColumn: "1 / -1" }} />
          <button type="submit" className={s.searchBtn}>{t("p2p.publish")}</button>
        </form>
        <p className={s.meta}>{t("p2p.lock_note")}</p>
      </Card>

      <Card title={t("p2p.tab_mine")}>
        {offers.length === 0 ? (
          <Note>{t("p2p.no_offers")}</Note>
        ) : (
          <ul className={s.list}>
            {offers.map((o) => {
              const sold = Number(o.total) - Number(o.remaining);
              const pct = Math.min(100, (sold / Number(o.total)) * 100);
              return (
                <li key={o.id} className={s.offer}>
                  <div className={s.offerHead}>
                    <span className={s.seller}>{o.status === "open" ? t("p2p.open") : t("p2p.closed")}</span>
                    <span className={s.rate}>{Number(o.rate).toFixed(2)} {o.fiat} / USDT</span>
                  </div>
                  <div className={s.meta}>{t("p2p.pay")} : {o.payment_method} · {t("p2p.min")} {num(o.min_amount)} USDT</div>
                  <div className={s.meta}>{t("p2p.remaining")} : {num(o.remaining)} USDT {t("p2p.of")} {num(o.total)} · {t("p2p.sold")} {num(sold)}</div>
                  <div className={s.bar}><div className={s.fill} style={{ width: `${pct}%` }} /></div>
                  {o.status === "open" && Number(o.remaining) > 0 && (
                    <form action={cancelOffer}>
                      <input type="hidden" name="id" value={o.id} />
                      <button type="submit" className={s.cancelBtn}>{t("p2p.cancel")}</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </InfoPage>
  );
}
