import InfoPage, { Card, Para, Note, ButtonLink } from "../components/InfoPage";

// À remplacer par l'adresse réelle du support
const SUPPORT_EMAIL = "support@luxchain.app";

export default function Support() {
  return (
    <InfoPage title="Support" icon="support" eyebrow="Aide">
      <Card title="Besoin d’aide ?">
        <Para>Une question sur votre paiement, votre activation ou votre réseau ? Écrivez-nous, nous répondons dans les meilleurs délais.</Para>
        <ButtonLink href={`mailto:${SUPPORT_EMAIL}`} icon="mail">Écrire au support</ButtonLink>
      </Card>
      <Card title="Avant de nous écrire">
        <Para>Indiquez votre adresse e-mail de compte, la monnaie utilisée et le hash de transaction s’il s’agit d’un paiement.</Para>
        <Note>Ne partagez jamais votre mot de passe ni votre phrase de récupération de portefeuille.</Note>
      </Card>
    </InfoPage>
  );
}
