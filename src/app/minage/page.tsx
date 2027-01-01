// Page Minage : visuel animé, bouton, compte à rebours + boosts. Aucun montant de minage affiché.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import MineFx from "./MineFx";
import MineButton from "./MineButton";
import MineBoostCard from "./MineBoostCard";
import MineBoostGrid from "./MineBoostGrid";
import s from "./minage.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type BoostStatus = {
  active_count: number;
  daily_total: number;
  total_invested: number;
  total_earned: number;
  claimable_days: number;
  claimable_amount: number;
  boosts: any[];
};

export default async function Minage({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);

  const labels = {
    s1: t("min.s1"), s2: t("min.s2"), s3: t("min.s3"), s4: t("min.s4"),
    done: t("min.done"), nextAt: t("min.next_at"),
    inProgress: t("min.in_progress"), ready: t("min.ready"),
  };

  const boostCardLabels = {
    title: t("min.boost.active_title"),
    empty: t("min.boost.active_empty"),
    invested: t("min.boost.invested"),
    daily: t("min.boost.daily"),
    earned: t("min.boost.earned"),
    claim: t("min.boost.claim"),
    claimable: t("min.boost.claimable"),
    daysLeft: t("min.boost.days_left"),
    ratePerDay: t("min.boost.per_day"),
    noClaim: t("min.boost.no_claim"),
  };

  const boostGridLabels = {
    title: t("min.boost.plans_title"),
    subtitle: t("min.boost.plans_subtitle"),
    from: t("min.boost.from"),
    to: t("min.boost.to"),
    perDay: t("min.boost.per_day"),
    days: t("min.boost.days"),
    boost: t("min.boost.boost"),
    amount: t("min.boost.amount"),
    amountPlaceholder: t("min.boost.amount_placeholder"),
    confirm: t("min.boost.confirm"),
    cancel: t("min.boost.cancel"),
  };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: statusData } = await supabase.rpc("mining_status");
  const st = (statusData ?? {}) as {
    enabled?: boolean; active?: boolean; done_today?: boolean; open_today?: boolean; boosted?: boolean;
  };

  const { data: boostData } = await supabase.rpc("mining_boost_status");
  const bs: BoostStatus = (boostData ?? {
    active_count: 0, daily_total: 0, total_invested: 0, total_earned: 0,
    claimable_days: 0, claimable_amount: 0, boosts: [],
  }) as BoostStatus;

  const { data: plansData } = await supabase
    .from("mining_boost_plans")
    .select("id, min_usd, max_usd, daily_rate, duration_days, sort_order")
    .eq("enabled", true)
    .order("sort_order", { ascending: true });
  const plans = (plansData ?? []) as any[];

  return (
    <InfoPage title={t("min.title")} icon="tasks" eyebrow={t("min.eyebrow")} badge={st.boosted ? t("min.boost.badge") : undefined}>
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <Card>
        {!st.active ? (
          <Note>{t("min.need_active")}</Note>
        ) : !st.open_today ? (
          <Note>{t("min.weekend")}</Note>
        ) : !st.enabled ? (
          <Note>{t("min.unavailable")}</Note>
        ) : (
          <>
            <MineFx doneToday={!!st.done_today} labels={labels} />
            {!st.done_today && <MineButton labels={{ ...labels, button: t("min.button"), busy: t("min.busy") }} />}
          </>
        )}
      </Card>

      <Card>
        <MineBoostCard
          labels={boostCardLabels}
          boosts={bs.boosts}
          claimableAmount={bs.claimable_amount}
          claimableDays={bs.claimable_days}
          dailyTotal={bs.daily_total}
          totalInvested={bs.total_invested}
          totalEarned={bs.total_earned}
        />
      </Card>

      <Card title={t("min.how")}>
        <Para>{t("min.how_text")}</Para>
      </Card>

      {plans.length > 0 && (
        <Card>
          <MineBoostGrid plans={plans} labels={boostGridLabels} />
        </Card>
      )}
    </InfoPage>
  );
}
