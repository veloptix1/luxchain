// Gagner plus : toutes les sources de gains, lues en base (rangs, commissions, minage).
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Para, Note } from "../components/InfoPage";

const money = (v: number | string | null) =>
  v == null ? "—" : Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";

export default async function GagnerPlus() {
  const supabase = await createClient();
  const { data: levels } = await supabase.from("commission_levels").select("label, rate").order("level");
  const { data: ranks } = await supabase
    .from("ranks")
    .select("name, referrals_required, bonus, reward_self, reward_parent")
    .order("level");
  const { data: mining } = await supabase.from("mining_settings").select("reward_usd, enabled").eq("id", 1).maybeSingle();

  const rankRows = (ranks ?? []).filter((r: any) => Number(r.bonus ?? 0) > 0 || Number(r.reward_self ?? 0) > 0);

  return (
    <InfoPage title="Gagner plus" icon="coins" eyebrow="Vos revenus">
      <Card title="Parrainage (à l’activation)">
        <Para>Chaque membre activé dans votre réseau vous rapporte une commission.</Para>
        {(levels ?? []).map((l: any, i: number) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 0", borderBottom: "1px solid #eef2f7" }}>
            <span>{l.label}</span>
            <strong>{money(l.rate)}</strong>
          </div>
        ))}
      </Card>

      <Card title="Rangs et bonus">
        <Para>Un bonus unique est versé quand vous atteignez un rang.</Para>
        {rankRows.length === 0 ? (
          <Note>Les bonus de rang ne sont pas encore définis.</Note>
        ) : (
          rankRows.map((r: any) => (
            <div key={r.name} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 0", borderBottom: "1px solid #eef2f7" }}>
              <span>{r.name} · {r.referrals_required} filleuls directs</span>
              <strong>{money(r.bonus)}</strong>
            </div>
          ))
        )}
      </Card>

      <Card title="Minage quotidien">
        <Para>Un minage par jour, du lundi au vendredi (fermé le samedi et le dimanche).</Para>
        <Note>{mining?.enabled ? "Minage activé." : "Minage momentanément indisponible."}</Note>
      </Card>

      <Card title="Conseil">
        <Para>Partagez votre lien de parrainage. Plus votre réseau est actif, plus vos gains augmentent.</Para>
      </Card>
    </InfoPage>
  );
}
