import InfoPage, { Card, Para, Note, ButtonLink } from "../components/InfoPage";
import { getSettings } from "../lib-settings";

export default async function Support() {
  const s = await getSettings();
  const waGroup = s.link_whatsapp_group?.trim();
  const tgChannel = s.link_telegram_channel?.trim();
  const email = s.support_email;
  const whatsapp = s.support_whatsapp?.replace(/\D/g, "");
  const telegram = s.support_telegram?.replace(/^@/, "");

  return (
    <InfoPage title="Support" icon="support" eyebrow="Aide">
      <Card title="Mes tickets">
        <Para>Ouvrez un ticket : le support vous répond directement dans l’application.</Para>
        <ButtonLink href="/support/tickets" icon="support">Ouvrir un ticket</ButtonLink>
      </Card>
      <Card title="Besoin d’aide ?">
        <Para>Une question sur votre paiement, votre activation ou votre réseau ? Contactez-nous.</Para>
        {s.support_horaires && <Para>Disponibilité : {s.support_horaires}</Para>}
        {email && <ButtonLink href={`mailto:${email}`} icon="mail">Écrire par e-mail</ButtonLink>}
        {whatsapp && <ButtonLink href={`https://wa.me/${whatsapp}`} icon="support">Écrire sur WhatsApp</ButtonLink>}
        {telegram && <ButtonLink href={`https://t.me/${telegram}`} icon="support">Écrire sur Telegram</ButtonLink>}
        {!email && !whatsapp && !telegram && <Para>Les moyens de contact sont en cours de configuration.</Para>}
      </Card>
      <Card title="Communauté">
        <Para>Rejoignez le groupe et le canal officiels de LuxChain.</Para>
        {waGroup && <ButtonLink href={waGroup} icon="support">Groupe WhatsApp officiel</ButtonLink>}
        {tgChannel && <ButtonLink href={tgChannel} icon="support">Canal Telegram</ButtonLink>}
        {!waGroup && !tgChannel && <Para>Les liens de la communauté seront publiés ici très bientôt.</Para>}
      </Card>
      <Card title="Avant de nous écrire">
        <Para>Indiquez votre adresse e-mail de compte, la monnaie utilisée et le hash de transaction s’il s’agit d’un paiement.</Para>
        <Note>Ne partagez jamais votre mot de passe ni votre phrase de récupération de portefeuille.</Note>
      </Card>
    </InfoPage>
  );
}
