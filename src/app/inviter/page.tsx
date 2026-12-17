// Inviter : lien de parrainage, rang actuel, les 12 rangs avec leurs seuils et bonus, gains réseau.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Para } from "../components/InfoPage";
import ReferralActions from "../dashboard/ReferralActions";
import { rankFor } from "@/lib/rank";
import s from "./inviter.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type Rank = {
  level: number;
  name: string;
  referrals_required: number;
  bonus: number | string | null;
};

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://luxchain-prod.vercel.app";

const money = (v: number | string) =>
  Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function Inviter({ searchParams }: Props) {
  await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase
    .from("profiles")
    .select("is_active, direct_referrals_count, referral_code")
    .eq("id", user.id)
    .single();
  if (!me?.is_active) redirect("/activer");

  const { data: ranksRaw } = await supabase
    .from("ranks")
    .select("level, name, referrals_required, bonus")
    .order("level");
  const ranks = (ranksRaw ?? []) as Rank[];

  const { data: gains } = await supabase
    .from("commissions")
    .select("amount")
    .eq("user_id", user.id)
    .eq("kind", "niveau");
  const gainsReseau = (gains ?? []).reduce((a: number, g: any) => a + Number(g.amount), 0);

  const direct = Number(me.direct_referrals_count ?? 0);
  const current = rankFor(ranks, direct) ?? "Bronze";
  const next = ranks.find((r) => Number(r.referrals_required) > direct);
  const restant = next ? Number(next.referrals_required) - direct : 0;

  const link = `${SITE_URL}/inscription?ref=${me.referral_code ?? ""}`;

  return (
    <InfoPage title="Inviter" icon="network" eyebrow="Parrainage">
      <Card title="Mon lien de parrainage">
        <Para>Partagez ce lien pour inviter vos proches. Seuls les filleuls activés comptent.</Para>
        <ReferralActions link={link} />
      </Card>

      <Card title="Mon rang">
        <Para>
          Vous êtes au rang {current} avec {direct} filleul{direct > 1 ? "s" : ""} direct{direct > 1 ? "s" : ""}.
        </Para>
        {next && (
          <div className={`${s.tier} ${s.tierNext}`}>
            <div>
              <div className={s.tierName}>Prochain : {next.name}</div>
              <div className={s.tierReq}>
                Encore {restant} filleul{restant > 1 ? "s" : ""} direct{restant > 1 ? "s" : ""}
              </div>
            </div>
            {Number(next.bonus ?? 0) > 0 && (
              <span className={s.tierBonus}>+${money(next.bonus ?? 0)}</span>
            )}
          </div>
        )}
      </Card>

      <Card title="Les 12 rangs">
        <ul className={s.tiers}>
          {ranks.map((r) => {
            const ok = direct >= Number(r.referrals_required);
            const bonus = Number(r.bonus ?? 0);
            return (
              <li key={r.level} className={s.tier}>
                <div>
                  <div className={s.tierName}>{r.name}</div>
                  <div className={s.tierReq}>{r.referrals_required} filleuls directs</div>
                </div>
                <span className={`${s.tierBonus} ${ok ? s.tierOk : ""}`}>
                  {ok ? "Atteint ✓" : bonus > 0 ? `+$${money(bonus)}` : "—"}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title="Gains de mon réseau">
        <span className={s.big}>${money(gainsReseau)}</span>
        <Para>Commissions versées à chaque activation d’un membre de vos trois niveaux.</Para>
      </Card>
    </InfoPage>
  );
}
