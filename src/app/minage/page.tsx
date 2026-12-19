// Page Minage : visuel animé, bouton de minage et compte à rebours. Aucun montant affiché.
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";
import MineFx from "./MineFx";
import MineButton from "./MineButton";
import s from "./minage.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

export default async function Minage({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");

  const { data } = await supabase.rpc("mining_status");
  const st = (data ?? {}) as { enabled?: boolean; active?: boolean; done_today?: boolean; open_today?: boolean };

  return (
    <InfoPage title="Minage" icon="tasks" eyebrow="Quotidien">
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <Card>
        {!st.active ? (
          <Note>Activez votre compte pour accéder au minage.</Note>
        ) : !st.open_today ? (
          <Note>Le minage est fermé le samedi et le dimanche. Revenez lundi.</Note>
        ) : !st.enabled ? (
          <Note>Le minage est momentanément indisponible.</Note>
        ) : (
          <>
            <MineFx doneToday={!!st.done_today} />
            {!st.done_today && <MineButton />}
          </>
        )}
      </Card>

      <Card title="Comment ça marche">
        <Para>Venez miner une fois par jour. Chaque minage ajoute un petit gain à votre solde.</Para>
      </Card>
    </InfoPage>
  );
}
