// Mises à niveau : rang actuel, progression, et un bloc autonome par rang. Textes traduits.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Note } from "../components/InfoPage";
import RankItem from "./RankItem";
import { rankFor } from "@/lib/rank";
import RankIcon from "./RankIcon";
import "./upgrades-page.css";

type Rank = {
  level: number; name: string; referrals_required: number;
  upgrade_cost: number | string | null; reward_self: number | string | null;
  reward_parent: number | string | null; bonus?: number | string | null;
};

const PLURAL: Record<string, { s: string; p: string }> = {
  fr: { s: "filleul", p: "filleuls" },
  en: { s: "referral", p: "referrals" },
  ar: { s: "إحالة", p: "إحالات" },
  es: { s: "referido", p: "referidos" },
};

export default async function Upgrades() {
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const unit = (n: number) => (n > 1 ? PLURAL[locale]?.p ?? PLURAL.fr.p : PLURAL[locale]?.s ?? PLURAL.fr.s);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase
    .from("profiles").select("is_active, direct_referrals_count, current_tier")
    .eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  const { data } = await supabase
    .from("ranks")
    .select("level, name, referrals_required, upgrade_cost, reward_self, reward_parent, bonus")
    .order("level");
  const ranks = (data ?? []) as Rank[];

  const refs = Number(me.direct_referrals_count ?? 0);
  const current = rankFor(ranks, refs) ?? me.current_tier ?? ranks[0]?.name ?? "Bronze";
  const currentLevel = ranks.find((r) => r.name === current)?.level ?? 1;
  const next = ranks.find((r) => Number(r.referrals_required) > refs);
  const max = ranks[ranks.length - 1]?.referrals_required || 1;
  const pct = Math.min(100, Math.round((refs / Number(max)) * 100));
  const restant = next ? Number(next.referrals_required) - refs : 0;

  return (
    <InfoPage title={t("up.title")} icon="upgrade" eyebrow={t("up.eyebrow")}>
      <Card>
        <div className="up-hero">
          <RankIcon level={currentLevel} unlocked size={72} />
          <div className="up-hero-text">
            <span className="up-kicker">{t("up.your_rank")}</span>
            <span className="up-current">{current}</span>
            <span className="up-refs">{refs} {unit(refs)} {t("up.direct")}</span>
          </div>
        </div>
        <div className="up-track"><div className="up-fill" style={{ width: `${pct}%` }} /></div>
        {next ? (
          <Note>{t("up.remaining")} {restant} {unit(restant)} {t("up.direct")} {t("up.to_reach")} {next.name}.</Note>
        ) : (
          <Note>{t("up.max")}</Note>
        )}
      </Card>

      {ranks.map((r) => {
        const state: "done" | "current" | "next" | "locked" =
          r.level < currentLevel ? "done"
          : r.level === currentLevel ? "current"
          : next && r.level === next.level ? "next"
          : "locked";
        return <RankItem key={r.level} r={r} state={state} />;
      })}
    </InfoPage>
  );
}
