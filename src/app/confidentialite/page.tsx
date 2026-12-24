// Politique de confidentialité de LuxChain. Version à faire relire par un juriste avant publication.
import InfoPage, { Card, Heading, Para, Note, Items } from "../components/InfoPage";

export default function Confidentialite() {
  return (
    <InfoPage title="Politique de confidentialité" icon="shield" eyebrow="Vos données">
      <Note>
        Version à faire valider par un professionnel du droit avant publication. Dernière mise à jour : [date].
      </Note>

      <Card title="1. Qui traite vos données">
        <Para>
          Le responsable du traitement est [nom juridique de la société], [adresse]. Contact pour toute question sur vos
          données : [e-mail dédié à la vie privée].
        </Para>
      </Card>

      <Card title="2. Données collectées">
        <Items items={[
          "Identité et compte : nom d'utilisateur, adresse e-mail, pays, numéro de téléphone, mot de passe (stocké sous forme protégée, jamais en clair).",
          "Parrainage : code de parrainage, liens avec les membres de votre réseau, date d'inscription.",
          "Activité : minages, gains, retraits, demandes de paiement, transactions P2P, tickets de support.",
          "Paiements : hash de transaction, adresse de paiement que vous indiquez, montants, statut de vérification.",
          "Photo de profil, si vous en envoyez une.",
          "Données techniques : journaux de connexion et de sécurité, adresse IP, type d'appareil et de navigateur.",
        ]} />
      </Card>

      <Card title="3. Pourquoi nous les utilisons">
        <Items items={[
          "Créer et gérer votre compte, et vous authentifier.",
          "Calculer et verser les commissions, bonus, minages et retraits.",
          "Vérifier les paiements d'activation et prévenir la fraude.",
          "Répondre à vos demandes de support.",
          "Vous envoyer des notifications liées à votre compte.",
          "Respecter nos obligations légales, notamment de lutte contre le blanchiment.",
        ]} />
      </Card>

      <Card title="4. Base légale">
        <Para>
          L'exécution du contrat (accès au service), nos obligations légales (comptabilité, lutte contre la fraude) et
          notre intérêt légitime (sécurité, prévention des abus). Pour les communications non essentielles, votre consentement.
        </Para>
      </Card>

      <Card title="5. Blockchain : une limite importante">
        <Note>
          Les transactions crypto sont publiques et permanentes sur la blockchain. L'adresse, le montant et le hash
          d'une transaction peuvent être consultés par n'importe qui. Nous ne pouvons pas effacer ces informations.
        </Note>
      </Card>

      <Card title="6. Qui a accès à vos données">
        <Para>
          L'équipe de LuxChain, selon le besoin d'en connaître. Nos prestataires techniques, qui traitent les données
          pour notre compte : hébergement du site (Vercel), base de données et authentification (Supabase), e-mails
          transactionnels, et services de consultation de la blockchain. Nous ne vendons pas vos données.
        </Para>
      </Card>

      <Card title="7. Transferts hors de votre pays">
        <Para>
          Certains prestataires sont situés hors de votre pays. Les transferts sont encadrés par des garanties
          appropriées, selon la réglementation applicable.
        </Para>
      </Card>

      <Card title="8. Durée de conservation">
        <Items items={[
          "Données du compte : pendant la durée de la relation, puis [durée] après la fermeture.",
          "Données de paiement et de transaction : [durée légale], pour nos obligations comptables et de lutte contre la fraude.",
          "Journaux de sécurité : [durée] maximum.",
          "Messages de support : [durée] après la clôture du ticket.",
        ]} />
      </Card>

      <Card title="9. Sécurité">
        <Para>
          Nous utilisons le chiffrement des connexions (HTTPS), un hachage des mots de passe, des règles d'accès par
          rôle dans la base de données, et une journalisation des actions d'administration. Aucun système n'est
          totalement sûr : protégez aussi votre compte avec un mot de passe unique.
        </Para>
      </Card>

      <Card title="10. Vos droits">
        <Para>
          Selon votre pays, vous disposez notamment des droits d'accès, de rectification, d'effacement, de limitation,
          d'opposition, de portabilité et de retrait de votre consentement. Pour les exercer, écrivez au support ou à
          l'adresse de contact. Vous pouvez aussi introduire une réclamation auprès de l'autorité de protection des
          données de votre pays.
        </Para>
      </Card>

      <Card title="11. Cookies et stockage local">
        <Para>
          Le site utilise des cookies nécessaires à la session de connexion et à la sécurité, ainsi que des préférences
          de langue. Nous n'utilisons pas de cookies publicitaires. Le délai d'inactivité de session est de 15 minutes.
        </Para>
      </Card>

      <Card title="12. Mineurs">
        <Para>
          Le service est réservé aux personnes majeures. Nous ne collectons pas sciemment de données de mineurs.
        </Para>
      </Card>

      <Card title="13. Modifications">
        <Para>
          Nous pouvons mettre à jour cette politique. La date de mise à jour est indiquée en haut de la page, et les
          changements importants vous seront signalés.
        </Para>
      </Card>
    </InfoPage>
  );
}
