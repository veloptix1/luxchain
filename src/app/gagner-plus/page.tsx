// Affiche les commissions et les paliers tels qu'ils sont réglés par l'admin.
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Items, Para } from "../components/InfoPage";

const money = (v: number | string) =>
  Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default async function GagnerPlus() {
  const supabase = await createClient();
  const { data: levels } = await supabase.from("commission_levels").select("label, rate").order("level");
  const { data: tiers } = await supabase.from("tier_bonuses").select("name, required, bonus").order("sort_order");

  const items = [
    ...(levels ?? []).map((l: any) => `${l.label} : ${money(l.rate)} $ par membre activé`),
    ...(tiers ?? []).map((t: any) => `Palier ${t.name} : ${money(t.bonus)} $ à ${t.required} filleuls directs`),
  ];

  return (
    <InfoPage title="Gagner plus" icon="coins" eyebrow="Revenus">
      <Card title="Vos sources de gains">
        <Items items={items} />
      </Card>
      <Card title="Conseil">
        <Para>Partagez votre lien de parrainage. Plus votre réseau est actif, plus vos gains augmentent.</Para>
      </Card>
    </InfoPage>
  );
}
