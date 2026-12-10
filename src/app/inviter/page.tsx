// Inviter : objectif réseau (100 filleuls actifs par niveau), bonus à récupérer, upgrades et gains réseau.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import ReferralActions from "../dashboard/ReferralActions";
import s from "./inviter.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://luxchain-prod.vercel.app";

const money = (v: number | string) =>
  Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type TreeRow = { level: number; is_active: boolean };
type Tier = { name: string; required: number; bonus: number | string };

export default async function Inviter({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: me } = await supabase
    .from("profiles")
    .select("is_active, direct_referrals_count, current_tier, referral_code")
    .eq("id", user.id)
    .single();
  if (!me?.is_active) redirect("/activer");




  const { data: gains } = await supabase
    .from("commissions").select("amount")
    .eq("user_id", user.id).eq("kind", "niveau");
  const gainsReseau = (gains ?? []).reduce((a: number, g: any) => a + Number(g.amount), 0);

  const { data: tiersRaw } = await supabase
    .from("tier_bonuses").select("name, required, bonus").order("required");
  const tiers = (tiersRaw ?? []) as Tier[];
  const direct = Number(me.direct_referrals_count ?? 0);
  const nextTier = tiers.find((t) => Number(t.required) > direct);

  const link = `${SITE_URL}/inscription?ref=${me.referral_code ?? ""}`;

  return (
    <InfoPage title="Inviter" icon="network" eyebrow="Objectif réseau">

      <Card title="Mon lien de parrainage">
        <Para>Partagez ce lien pour inviter vos proches. Seuls les filleuls activés comptent dans l’objectif.</Para>
        <ReferralActions link={link} />
      </Card>

      <Card title="Upgrades et bonus de palier">
        <Para>Vous êtes palier {me.current_tier ?? "Membre"} avec {direct} filleul{direct > 1 ? "s" : ""} direct{direct > 1 ? "s" : ""}.</Para>
        {nextTier && (
          <div className={`${s.tier} ${s.tierNext}`}>
            <div>
              <div className={s.tierName}>Prochain : {nextTier.name}</div>
              <div className={s.tierReq}>Encore {Number(nextTier.required) - direct} filleul{Number(nextTier.required) - direct > 1 ? "s" : ""} direct{Number(nextTier.required) - direct > 1 ? "s" : ""}</div>
            </div>
            <span className={s.tierBonus}>+${money(nextTier.bonus)}</span>
          </div>
        )}
        <ul className={s.tiers}>
          {tiers.map((t) => {
            const ok = direct >= Number(t.required);
            return (
              <li key={t.name} className={s.tier}>
                <div>
                  <div className={s.tierName}>{t.name}</div>
                  <div className={s.tierReq}>{t.required} filleuls directs</div>
                </div>
                <span className={`${s.tierBonus} ${ok ? s.tierOk : ""}`}>
                  {ok ? "Débloqué ✓" : `+$${money(t.bonus)}`}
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
