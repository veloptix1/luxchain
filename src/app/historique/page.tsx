// Historique : filleuls du réseau, puis gains et retraits. Le minage n'est pas affiché.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import styles from "./historique.module.css";

const DATE_LOCALE: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar", es: "es-ES" };

type Member = { member_id: string; full_name: string | null; level: number; joined_at: string; is_active: boolean };
type Gain = { id: string; kind: string; level: number | null; tier: string | null; amount: number | string; created_at: string };
type Retrait = { id: string; amount: number | string; status: string; created_at: string };

export default async function Historique() {
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const dateLocale = DATE_LOCALE[locale] ?? "fr-FR";

  const money = (v: number | string) =>
    Number(v).toLocaleString(dateLocale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const date = (v: string) =>
    new Date(v).toLocaleDateString(dateLocale, { day: "numeric", month: "short", year: "numeric" });

  const STATUS_RETRAIT: Record<string, { label: string; cls: string }> = {
    pending: { label: t("hist.pending"), cls: styles.pillPending },
    approved: { label: t("hist.approved"), cls: styles.pillOk },
    paid: { label: t("hist.paid"), cls: styles.pillOk },
    rejected: { label: t("hist.rejected"), cls: styles.pillBad },
  };

  function libelleGain(g: { kind: string; level: number | null; tier: string | null }) {
    if (g.kind === "niveau") return `${t("hist.commission")} ${g.level}`;
    if (g.kind === "palier") return `${t("hist.bonus_tier")} ${g.tier}`;
    return `${t("hist.adjustment")}${g.tier ? " : " + g.tier : ""}`;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data: membersRaw } = await supabase.rpc("get_network_tree", { user_id: user.id });
  const { data: gainsRaw } = await supabase
    .from("commissions")
    .select("id, kind, level, tier, amount, created_at")
    .eq("user_id", user.id)
    .in("kind", ["niveau", "palier", "manuel"])
    .order("created_at", { ascending: false })
    .limit(100);
  const { data: retraitsRaw } = await supabase
    .from("withdrawals")
    .select("id, amount, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const members = ((membersRaw ?? []) as Member[]).sort(
    (a, b) => new Date(b.joined_at).getTime() - new Date(a.joined_at).getTime()
  );
  const gains = (gainsRaw ?? []) as Gain[];
  const retraits = (retraitsRaw ?? []) as Retrait[];

  return (
    <InfoPage title={t("hist.title")} icon="calendar" eyebrow={t("hist.eyebrow")}>
      <Card title={`${t("hist.my_members")} (${members.length})`}>
        {members.length === 0 ? (
          <Para>{t("hist.no_members")}</Para>
        ) : (
          <ul className={styles.list}>
            {members.map((m) => (
              <li key={m.member_id} className={styles.row}>
                <div className={styles.info}>
                  <span className={styles.label}>{m.full_name || t("net.member_one")}</span>
                  <span className={styles.date}>{t("net.joined")} {date(m.joined_at)} · {t("hist.level")} {m.level}</span>
                </div>
                <span className={`${styles.pill} ${m.is_active ? styles.pillOk : styles.pillOff}`}>
                  {m.is_active ? t("net.active") : t("net.pending")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title={t("hist.gains_withdrawals")}>
        <div className={styles.section}>
          <span className={styles.sub}>{t("hist.gains")}</span>
          {gains.length === 0 ? (
            <Note>{t("hist.no_gains")}</Note>
          ) : (
            <ul className={styles.list}>
              {gains.map((g) => {
                const n = Number(g.amount);
                return (
                  <li key={g.id} className={styles.row}>
                    <div className={styles.info}>
                      <span className={styles.label}>{libelleGain(g)}</span>
                      <span className={styles.date}>{date(g.created_at)}</span>
                    </div>
                    <span className={`${styles.amount} ${n < 0 ? styles.amountNeg : ""}`}>
                      {n > 0 ? "+" : ""}${money(n)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          <span className={styles.sub}>{t("hist.withdrawals")}</span>
          {retraits.length === 0 ? (
            <Note>{t("hist.no_withdrawals")}</Note>
          ) : (
            <ul className={styles.list}>
              {retraits.map((r) => {
                const st = STATUS_RETRAIT[r.status] ?? { label: r.status, cls: styles.pillOff };
                return (
                  <li key={r.id} className={styles.row}>
                    <div className={styles.info}>
                      <span className={styles.label}>{t("hist.withdrawal")}</span>
                      <span className={styles.date}>{date(r.created_at)}</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <span className={styles.amount}>-${money(r.amount)}</span>
                      <span className={`${styles.pill} ${st.cls}`}>{st.label}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>
    </InfoPage>
  );
}
