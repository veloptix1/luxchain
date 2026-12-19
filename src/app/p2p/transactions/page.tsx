// Mes transactions P2P : statut, minuteur et actions selon le rôle. Traduit.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Note } from "../../components/InfoPage";
import { markPaid, release, cancelTrade, openDispute } from "./actions";
import s from "../p2p.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type Trade = {
  id: string; amount: number | string; rate: number | string; fiat: string;
  status: string; proof: string | null; dispute: string | null;
  expires_at: string; created_at: string; buyer_id: string; seller_id: string;
};

const LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function MesTransactions({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const nf = LOCALE[locale] ?? "fr-FR";
  const num = (v: number | string) => Number(v).toLocaleString(nf, { maximumFractionDigits: 2 });
  const STATUS: Record<string, string> = {
    pending_payment: t("p2p.st_pending_payment"), paid: t("p2p.st_paid"), released: t("p2p.st_released"),
    disputed: t("p2p.st_disputed"), cancelled: t("p2p.st_cancelled"), expired: t("p2p.st_expired"),
    refunded: t("p2p.st_refunded"),
  };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: me } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  const { data } = await supabase
    .from("p2p_trades")
    .select("id, amount, rate, fiat, status, proof, dispute, expires_at, created_at, buyer_id, seller_id")
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(50);
  const trades = (data ?? []) as Trade[];
  const now = Date.now();

  return (
    <InfoPage title={t("p2p.tab_trades")} icon="tasks" eyebrow={t("p2p.tab_trades")}>
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <div className={s.tabs}>
        <Link href="/p2p" className={s.tab}>{t("p2p.tab_market")}</Link>
        <Link href="/p2p/annonces" className={s.tab}>{t("p2p.tab_mine")}</Link>
        <Link href="/p2p/transactions" className={`${s.tab} ${s.tabOn}`}>{t("p2p.tab_trades")}</Link>
      </div>

      {trades.length === 0 ? (
        <Note>{t("p2p.no_trades")}</Note>
      ) : (
        <ul className={s.list}>
          {trades.map((tr) => {
            const isBuyer = tr.buyer_id === user.id;
            const left = Math.max(0, Math.floor((new Date(tr.expires_at).getTime() - now) / 60000));
            const expired = new Date(tr.expires_at).getTime() < now;
            return (
              <li key={tr.id} className={s.offer}>
                <div className={s.offerHead}>
                  <span className={s.seller}>{isBuyer ? t("p2p.buy_trade") : t("p2p.sell_trade")} · {num(tr.amount)} USDT</span>
                  <span className={s.rate}>{Number(tr.rate).toFixed(2)} {tr.fiat}</span>
                </div>
                <div className={s.meta}>{t("p2p.status")} : {STATUS[tr.status] ?? tr.status}</div>
                {tr.status === "pending_payment" && !expired && (
                  <div className={s.meta}>{t("p2p.time_left")} : {left} {t("p2p.minutes")}</div>
                )}
                {tr.proof && <div className={s.meta}>{t("p2p.proof")} : {tr.proof}</div>}
                {tr.dispute && <div className={s.meta}>{t("p2p.dispute_reason")} : {tr.dispute}</div>}

                {isBuyer && tr.status === "pending_payment" && !expired && (
                  <form action={markPaid} className={s.stack}>
                    <input type="hidden" name="id" value={tr.id} />
                    <input className={s.input} name="proof" placeholder={t("p2p.proof_ph")} required />
                    <button type="submit" className={s.buyBtn}>{t("p2p.i_paid")}</button>
                  </form>
                )}

                {!isBuyer && tr.status === "paid" && (
                  <form action={release}>
                    <input type="hidden" name="id" value={tr.id} />
                    <button type="submit" className={s.buyBtn}>{t("p2p.release")}</button>
                  </form>
                )}

                {isBuyer && tr.status === "pending_payment" && (
                  <form action={cancelTrade}>
                    <input type="hidden" name="id" value={tr.id} />
                    <button type="submit" className={s.cancelBtn}>{t("p2p.cancel_buy")}</button>
                  </form>
                )}

                {tr.status === "paid" && (
                  <form action={openDispute} className={s.stack}>
                    <input type="hidden" name="id" value={tr.id} />
                    <input className={s.input} name="reason" placeholder={t("p2p.describe")} required />
                    <button type="submit" className={s.cancelBtn}>{t("p2p.open_dispute")}</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </InfoPage>
  );
}
