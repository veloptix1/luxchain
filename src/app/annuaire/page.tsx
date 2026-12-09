import InfoPage, { Card, Items, Para } from "../components/InfoPage";

export default function Annuaire() {
  return (
    <InfoPage title="Annuaire" icon="directory" eyebrow="Communauté">
      <Card title="Bientôt disponible">
        <Para>Un annuaire pour retrouver les membres actifs de la communauté LuxChain.</Para>
      </Card>
      <Card title="Prévu">
        <Items items={["Recherche par nom ou pays", "Profils publics des membres actifs", "Choix de ce qui est visible"]} />
      </Card>
    </InfoPage>
  );
}
