"use client";
// Carte "Mes boosts actifs" + bouton Récupérer global.
import { claimBoosts } from "./actions";
import s from "./mineboost.module.css";

type Boost = {
  id: number;
  amount_usd: number;
  daily_rate: number;
  duration_days: number;
  started_at: string;
  ends_at: string;
  last_claimed_day: string | null;
  total_paid: number;
  status: string;
  min_usd: number;
  max_usd: number | null;
  days_left: number;
  claimable_workdays: number;
};

type Labels = {
  title: string;
  empty: string;
  invested: string;
  daily: string;
  earned: string;
  claim: string;
  claimable: string;
  daysLeft: string;
  ratePerDay: string;
  noClaim: string;
};

function fmtUSD(n: number) {
  return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + " $";
}
function fmtPct(r: number) {
  return (r * 100).toFixed(1).replace(".", ",") + " %";
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export default function MineBoostCard({
  labels, boosts, claimableAmount, claimableDays, dailyTotal, totalInvested, totalEarned,
}: {
  labels: Labels;
  boosts: Boost[];
  claimableAmount: number;
  claimableDays: number;
  dailyTotal: number;
  totalInvested: number;
  totalEarned: number;
}) {
  const canClaim = claimableDays > 0 && claimableAmount > 0;

  return (
    <div className={s.wrap}>
      <div className={s.head}>
        <h2 className={s.title}>{labels.title}</h2>
        {canClaim && (
          <form action={claimBoosts}>
            <button type="submit" className={s.claimBtn}>
              {labels.claim} · {fmtUSD(claimableAmount)}
            </button>
          </form>
        )}
      </div>

      {boosts.length === 0 ? (
        <p className={s.empty}>{labels.empty}</p>
      ) : (
        <>
          <div className={s.stats}>
            <div className={s.stat}>
              <span className={s.statLabel}>{labels.invested}</span>
              <span className={s.statValue}>{fmtUSD(totalInvested)}</span>
            </div>
            <div className={s.stat}>
              <span className={s.statLabel}>{labels.daily}</span>
              <span className={s.statValue}>{fmtUSD(dailyTotal)}</span>
            </div>
            <div className={s.stat}>
              <span className={s.statLabel}>{labels.earned}</span>
              <span className={s.statValue}>{fmtUSD(totalEarned)}</span>
            </div>
          </div>

          <ul className={s.list}>
            {boosts.map((b) => (
              <li key={b.id} className={s.item}>
                <div className={s.itemMain}>
                  <span className={s.itemAmount}>{fmtUSD(b.amount_usd)}</span>
                  <span className={s.itemRate}>{fmtPct(b.daily_rate)} / {labels.ratePerDay}</span>
                </div>
                <div className={s.itemMeta}>
                  <span>{labels.daysLeft} : {b.days_left} j</span>
                  <span>→ {fmtDate(b.ends_at)}</span>
                </div>
                <div className={s.itemFoot}>
                  {b.claimable_workdays > 0 ? (
                    <span className={s.pending}>
                      {labels.claimable} : {b.claimable_workdays} j
                    </span>
                  ) : (
                    <span className={s.none}>{labels.noClaim}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
