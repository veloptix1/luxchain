import InfoPage, { Card, Para } from "../components/InfoPage";

export default function Taches() {
  return (
    <InfoPage title="Tâches" icon="tasks" eyebrow="Missions">
      <Card title="Bientôt disponible">
        <Para>Des missions simples à accomplir pour gagner des bonus. Les tâches apparaîtront ici dès leur mise en ligne.</Para>
      </Card>
    </InfoPage>
  );
}
