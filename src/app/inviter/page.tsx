// Inviter : lien de parrainage, rang actuel, les 12 rangs avec seuils et bonus, gains réseau. Textes traduits.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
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

const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

const PLURAL: Record<string, { s: string; p: string }> = {
  fr: { s: "filleul", p: "filleuls" },
  en: { s: "referral", p: "referrals" },
  ar: { s: "إحالة", p: "إحالات" },
  es: { s: "referido", p: "referidos" },
};

export default async function Inviter({ searchParams }: Props) {
  await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const numLocale = DATE_LOCALE[locale] ?? "fr-FR";
  const money = (v: number | string) =>
    Number(v).toLocaleString(numLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const unit = (n: number) => (n > 1 ? PLURAL[locale]?.p ?? PLURAL.fr.p : PLURAL[locale]?.s ?? PLURAL.fr.s);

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
    <InfoPage title={t("inv.title")} icon="network" eyebrow={t("inv.eyebrow")}>
      <Card title={t("inv.my_link")}>
        <Para>{t("inv.link_text")}</Para>
        <ReferralActions link={link} />
      </Card>

      <Card title={t("inv.my_rank")}>
        <Para>
          {t("inv.you_are")} {current} {t("inv.with")} {direct} {unit(direct)} {t("up.direct")}.
        </Para>
        {next && (
          <div className={`${s.tier} ${s.tierNext}`}>
            <div>
              <div className={s.tierName}>{t("inv.next")} : {next.name}</div>
              <div className={s.tierReq}>
                {t("up.remaining")} {restant} {unit(restant)} {t("up.direct")}
              </div>
            </div>
            {Number(next.bonus ?? 0) > 0 && (
              <span className={s.tierBonus}>+${money(next.bonus ?? 0)}</span>
            )}
          </div>
        )}
      </Card>

      <Card title={t("inv.all_ranks")}>
        <ul className={s.tiers}>
          {ranks.map((r) => {
            const ok = direct >= Number(r.referrals_required);
            const bonus = Number(r.bonus ?? 0);
            return (
              <li key={r.level} className={s.tier}>
                <div>
                  <div className={s.tierName}>{r.name}</div>
                  <div className={s.tierReq}>{r.referrals_required} {PLURAL[locale]?.p ?? PLURAL.fr.p}</div>
                </div>
                <span className={`${s.tierBonus} ${ok ? s.tierOk : ""}`}>
                  {ok ? `${t("inv.reached")} ✓` : bonus > 0 ? `+$${money(bonus)}` : "—"}
                </span>
              </li>
            );
          })}
        </ul>
      </Card>

      <Card title={t("inv.network_earnings")}>
        <span className={s.big}>${money(gainsReseau)}</span>
        <Para>{t("inv.earnings_text")}</Para>
      </Card>
    </InfoPage>
  );
}
