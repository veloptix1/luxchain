// Mises à niveau : rang actuel et les 12 rangs, avec une illustration vectorielle par rang.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import RankIcon from "./RankIcon";
import s from "./rangs.module.css";

type Rank = {
  level: number; name: string; referrals_required: number;
  upgrade_cost: number | string | null; reward_self: number | string | null; reward_parent: number | string | null;
};

const money = (v: number | string | null) =>
  v == null ? "-" : Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";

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
    .select("level, name, referrals_required, upgrade_cost, reward_self, reward_parent")
    .order("level");
  const ranks = (data ?? []) as Rank[];

  const refs = Number(me.direct_referrals_count ?? 0);
  const current = me.current_tier || ranks[0]?.name || "Bronze";
  const currentLevel = ranks.find((r) => r.name === current)?.level ?? 1;
  const next = ranks.find((r) => Number(r.referrals_required) > refs);

  return (
    <InfoPage title="Mises à niveau" icon="upgrade" eyebrow="Rangs">
      <Card title="Votre rang">
        <div className={s.hero}>
          <RankIcon level={currentLevel} unlocked size={72} />
          <div>
            <span className={s.current}>{current}</span>
            <Para>{refs} filleul{refs > 1 ? "s" : ""} direct{refs > 1 ? "s" : ""}.</Para>
          </div>
        </div>
        {next ? (
          <Note>Encore {Number(next.referrals_required) - refs} filleul{Number(next.referrals_required) - refs > 1 ? "s" : ""} direct{Number(next.referrals_required) - refs > 1 ? "s" : ""} pour atteindre {next.name}.</Note>
        ) : (
          <Note>Vous avez atteint le rang maximum.</Note>
        )}
      </Card>

      <div className={s.grid}>
        {ranks.map((r) => {
          const unlocked = Number(r.level) <= currentLevel;
          return (
            <article key={r.level} className={`${s.tile} ${r.level === currentLevel ? s.tileOn : ""} ${unlocked ? "" : s.locked}`}>
              <RankIcon level={r.level} unlocked={unlocked} size={56} />
              <span className={s.name}>{r.name}</span>
              <span className={s.meta}>{r.referrals_required} filleuls</span>
              <span className={s.meta}>Upgrade {money(r.upgrade_cost)}</span>
            </article>
          );
        })}
      </div>
    </InfoPage>
  );
}
