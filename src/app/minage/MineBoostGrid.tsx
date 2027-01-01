"use client";
// Grille des paliers avec bouton Booster + champ montant.
import { useState } from "react";
import { subscribeBoost } from "./actions";
import s from "./mineboost.module.css";

type Plan = {
  id: number;
  min_usd: number;
  max_usd: number | null;
  daily_rate: number;
  duration_days: number;
  sort_order: number;
};

type Labels = {
  title: string;
  subtitle: string;
  from: string;
  to: string;
  perDay: string;
  days: string;
  boost: string;
  amount: string;
  amountPlaceholder: string;
  confirm: string;
  cancel: string;
};

function fmtUSD(n: number) {
  return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n) + " $";
}
function fmtPct(r: number) {
  return (r * 100).toFixed(1).replace(".", ",") + " %";
}

export default function MineBoostGrid({ plans, labels }: { plans: Plan[]; labels: Labels }) {
  const [openId, setOpenId] = useState<number | null>(null);

  return (
    <div className={s.gridWrap}>
      <h2 className={s.gridTitle}>{labels.title}</h2>
      <p className={s.gridSubtitle}>{labels.subtitle}</p>

      <div className={s.grid}>
        {plans.map((p) => {
          const isOpen = openId === p.id;
          const rangeLabel = p.max_usd != null
            ? `${fmtUSD(p.min_usd)} – ${fmtUSD(p.max_usd)}`
            : `${labels.from} ${fmtUSD(p.min_usd)}`;

          return (
            <div key={p.id} className={`${s.plan} ${isOpen ? s.planOpen : ""}`}>
              <div className={s.planHead}>
                <span className={s.planRange}>{rangeLabel}</span>
                <span className={s.planRate}>{fmtPct(p.daily_rate)} / {labels.perDay}</span>
              </div>
              <div className={s.planMeta}>{labels.days} : {p.duration_days} jours</div>

              {!isOpen ? (
                <button type="button" className={s.boostBtn} onClick={() => setOpenId(p.id)}>
                  {labels.boost}
                </button>
              ) : (
                <form action={subscribeBoost} className={s.form}>
                  <input type="hidden" name="plan_id" value={p.id} />
                  <input
                    className={s.input}
                    name="amount"
                    inputMode="decimal"
                    placeholder={`${labels.amountPlaceholder} (${fmtUSD(p.min_usd)}${p.max_usd != null ? ` – ${fmtUSD(p.max_usd)}` : "+"})`}
                    defaultValue={p.min_usd}
                    required
                    autoFocus
                  />
                  <div className={s.formRow}>
                    <button type="submit" className={s.confirmBtn}>{labels.confirm}</button>
                    <button type="button" className={s.cancelBtn} onClick={() => setOpenId(null)}>{labels.cancel}</button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
