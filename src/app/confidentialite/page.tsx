import InfoPage, { Card, Heading, Para, Note } from "../components/InfoPage";

export default function Confidentialite() {
  return (
    <InfoPage title="Confidentialité" icon="shield" eyebrow="Vos données">
      <Note>Version provisoire. Ce texte doit être relu par un professionnel du droit avant publication.</Note>
      <Card>
        <Heading>Données collectées</Heading>
        <Para>Nom, adresse e-mail, pays, numéro de téléphone, code de parrainage, et hash des transactions que vous soumettez pour l’activation.</Para>
        <Heading>Utilisation</Heading>
        <Para>Vos données servent à créer et sécuriser votre compte, vérifier les paiements, calculer vos commissions et vous contacter si nécessaire.</Para>
        <Heading>Conservation</Heading>
        <Para>Les données sont conservées tant que votre compte existe, puis pendant la durée requise par la loi.</Para>
        <Heading>Vos droits</Heading>
        <Para>Vous pouvez demander l’accès, la correction ou la suppression de vos données en écrivant au support.</Para>
        <Heading>Sécurité</Heading>
        <Para>Les mots de passe ne sont jamais affichés ni stockés en clair. L’accès aux données est restreint par des règles de sécurité côté base de données.</Para>
      </Card>
    </InfoPage>
  );
}
