// Mises à niveau : rang actuel, progression, et un bloc autonome par rang.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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

export default async function Upgrades() {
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

  return (
    <InfoPage title="Mises à niveau" icon="upgrade" eyebrow="Les 12 rangs">
      <Card>
        <div className="up-hero">
          <RankIcon level={currentLevel} unlocked size={72} />
          <div className="up-hero-text">
            <span className="up-kicker">Votre rang</span>
            <span className="up-current">{current}</span>
            <span className="up-refs">{refs} filleul{refs > 1 ? "s" : ""} direct{refs > 1 ? "s" : ""}</span>
          </div>
        </div>
        <div className="up-track"><div className="up-fill" style={{ width: `${pct}%` }} /></div>
        {next ? (
          <Note>Encore {Number(next.referrals_required) - refs} filleul{Number(next.referrals_required) - refs > 1 ? "s" : ""} direct{Number(next.referrals_required) - refs > 1 ? "s" : ""} pour atteindre {next.name}.</Note>
        ) : (
          <Note>Vous avez atteint le rang maximum.</Note>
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
