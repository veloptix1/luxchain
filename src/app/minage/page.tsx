// Page Minage : visuel animé, bouton et compte à rebours. Aucun montant affiché. Traduit.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getLocale } from "@/i18n/server";
import { translate } from "@/i18n/dict";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import MineFx from "./MineFx";
import MineButton from "./MineButton";
import s from "./minage.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function Minage({ searchParams }: Props) {
  const sp = await searchParams;
  const locale = await getLocale();
  const t = (k: string) => translate(locale, k);
  const labels = {
    s1: t("min.s1"), s2: t("min.s2"), s3: t("min.s3"), s4: t("min.s4"),
    done: t("min.done"), nextAt: t("min.next_at"), inProgress: t("min.in_progress"), ready: t("min.ready"),
  };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data } = await supabase.rpc("mining_status");
  const st = (data ?? {}) as { enabled?: boolean; active?: boolean; done_today?: boolean; open_today?: boolean };

  return (
    <InfoPage title={t("min.title")} icon="tasks" eyebrow={t("min.eyebrow")}>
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
      <Card title={t("min.how")}>
        <Para>{t("min.how_text")}</Para>
      </Card>
    </InfoPage>
  );
}
