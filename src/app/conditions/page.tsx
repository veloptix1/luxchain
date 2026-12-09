import InfoPage, { Card, Heading, Para, Note } from "../components/InfoPage";

export default function Conditions() {
  return (
    <InfoPage title="Conditions d’utilisation" icon="file" eyebrow="Légal">
      <Note>Version provisoire. Ce texte doit être relu par un professionnel du droit avant publication.</Note>
      <Card>
        <Heading>1. Acceptation</Heading>
        <Para>En créant un compte, vous acceptez les présentes conditions d’utilisation de LuxChain.</Para>
        <Heading>2. Compte</Heading>
        <Para>Vous êtes responsable de la confidentialité de vos identifiants et de l’exactitude des informations fournies.</Para>
        <Heading>3. Activation et paiements</Heading>
        <Para>L’accès au tableau de bord est soumis à l’activation du compte après vérification du paiement. Un paiement envoyé sur un mauvais réseau ou à une mauvaise adresse peut être perdu.</Para>
        <Heading>4. Commissions et bonus</Heading>
        <Para>Les commissions et bonus dépendent des règles affichées dans l’application et peuvent évoluer. Ils ne constituent pas une garantie de gain.</Para>
        <Heading>5. Comportements interdits</Heading>
        <Para>Il est interdit d’utiliser LuxChain pour frauder, créer de faux comptes ou perturber le service.</Para>
        <Heading>6. Modifications</Heading>
        <Para>LuxChain peut modifier ces conditions. La version en vigueur est celle publiée dans l’application.</Para>
      </Card>
    </InfoPage>
  );
}
