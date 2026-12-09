import InfoPage, { Card, Items, Para } from "../components/InfoPage";

export default function Formations() {
  return (
    <InfoPage title="Formations" icon="book" eyebrow="Apprendre">
      <Card title="Bientôt disponible">
        <Para>Des formations pour bien utiliser LuxChain, développer son réseau et suivre ses gains.</Para>
      </Card>
      <Card title="Au programme">
        <Items items={["Premiers pas sur LuxChain", "Comprendre les paliers et les bonus", "Partager son lien de parrainage efficacement"]} />
      </Card>
    </InfoPage>
  );
}
