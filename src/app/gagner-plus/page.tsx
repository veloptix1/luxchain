import InfoPage, { Card, Items, Para } from "../components/InfoPage";

export default function GagnerPlus() {
  return (
    <InfoPage title="Gagner plus" icon="coins" eyebrow="Revenus">
      <Card title="Vos sources de gains">
        <Items
          items={[
            "Parrainage direct : 1,50 $ par membre actif (niveau 1)",
            "Niveau 2 : 1,00 $ par membre actif de votre réseau",
            "Niveau 3 : 0,50 $ par membre actif de la troisième génération",
            "Bonus de palier : de 2 $ à 1 000 $ selon votre nombre de filleuls directs",
          ]}
        />
      </Card>
      <Card title="Conseil">
        <Para>Partagez votre lien de parrainage. Plus votre réseau est actif, plus vos gains augmentent.</Para>
      </Card>
    </InfoPage>
  );
}
