// Gagner plus : sources de gains lues en base (commissions, rangs, minage). Traduit, compatible mode sombre.
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";

const LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

export default async function GagnerPlus() {
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const nf = LOCALE[locale] ?? "fr-FR";
  const money = (v: number | string | null) =>
    v == null ? "—" : Number(v).toLocaleString(nf, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";

  const supabase = await createClient();
  const { data: levels } = await supabase.from("commission_levels").select("label, rate").order("level");
  const { data: ranks } = await supabase
    .from("ranks").select("name, referrals_required, bonus").order("level");
  const { data: mining } = await supabase
    .from("mining_settings").select("enabled").eq("id", 1).maybeSingle();

  const rankRows = (ranks ?? []).filter((r: any) => Number(r.bonus ?? 0) > 0);
  const row = { display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--lc-line, #eef2f7)" } as const;

  return (
    <InfoPage title={t("gp.title")} icon="coins" eyebrow={t("gp.eyebrow")}>
      <Card title={t("gp.referral")}>
        <Para>{t("gp.referral_text")}</Para>
        {(levels ?? []).map((l: any, i: number) => (
          <div key={i} style={row}>
            <span>{l.label}</span>
            <strong>{money(l.rate)}</strong>
          </div>
        ))}
      </Card>

      <Card title={t("gp.ranks")}>
        <Para>{t("gp.ranks_text")}</Para>
        {rankRows.length === 0 ? (
          <Note>{t("gp.no_ranks")}</Note>
        ) : (
          rankRows.map((r: any) => (
            <div key={r.name} style={row}>
              <span>{r.name} · {r.referrals_required} {t("gp.direct")}</span>
              <strong>{money(r.bonus)}</strong>
            </div>
          ))
        )}
      </Card>

      <Card title={t("gp.mining")}>
        <Para>{t("gp.mining_text")}</Para>
        <Note>{mining?.enabled ? t("gp.mining_on") : t("gp.mining_off")}</Note>
      </Card>

      <Card title={t("gp.tip")}>
        <Para>{t("gp.tip_text")}</Para>
      </Card>
    </InfoPage>
  );
}
