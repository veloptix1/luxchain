// Conditions d'utilisation de LuxChain. Version à faire relire par un juriste avant publication.
import InfoPage, { Card, Heading, Para, Note, Items } from "../components/InfoPage";

export default function Conditions() {
  return (
    <InfoPage title="Conditions d’utilisation" icon="file" eyebrow="Légal">
      <Note>
        Version à faire valider par un professionnel du droit avant publication. Dernière mise à jour : [date].
      </Note>

      <Card title="1. Présentation">
        <Para>
          LuxChain est un service en ligne qui propose un espace membre, un système de parrainage à trois niveaux,
          un minage quotidien, un marché entre membres et des retraits en cryptomonnaies. Ces conditions encadrent
          votre utilisation du service. En créant un compte, vous les acceptez.
        </Para>
        <Para>
          Éditeur : [nom juridique de la société], [pays], [adresse]. Contact : [e-mail de support].
        </Para>
      </Card>

      <Card title="2. Admission et compte">
        <Items items={[
          "Vous devez avoir au moins 18 ans, ou l'âge de la majorité dans votre pays.",
          "Un seul compte par personne. Les comptes multiples peuvent être suspendus.",
          "Vous êtes responsable de la confidentialité de vos identifiants et de toute action faite depuis votre compte.",
          "Vous devez fournir des informations exactes et les tenir à jour.",
        ]} />
      </Card>

      <Card title="3. Activation du compte">
        <Para>
          Un compte doit être activé avant d'accéder au tableau de bord, au minage, au parrainage et aux retraits.
          L'activation consiste en un paiement d'un montant fixé par LuxChain (actuellement 5 $ en équivalent crypto),
          effectué vers l'adresse indiquée sur le site. Le montant reçu doit correspondre au montant demandé. Un paiement
          envoyé sur un mauvais réseau, vers une mauvaise adresse ou avec un montant inférieur peut être perdu ou non attribué.
        </Para>
      </Card>

      <Card title="4. Parrainage et commissions">
        <Para>
          Les commissions de parrainage sont versées lors de l'activation d'un membre de votre réseau, selon les montants
          affichés sur la page Gagner plus. Les bonus de rang et les autres bonus sont versés une seule fois, selon les
          règles en vigueur au moment où ils sont atteints. LuxChain peut modifier ces montants et ces règles pour
          l'avenir ; les gains déjà crédités ne sont pas remis en cause, sauf fraude avérée.
        </Para>
        <Para>
          Les parrainages circulaires, les comptes fictifs, les auto-parrainages et toute manœuvre visant à gonfler
          artificiellement un réseau sont interdits et entraînent la suspension des comptes concernés et la suppression
          des gains associés.
        </Para>
      </Card>

      <Card title="5. Rangs et upgrades">
        <Para>
          Votre rang dépend du nombre de filleuls directs actifs, selon le tableau affiché sur la page Mises à niveau.
          Les seuils, coûts et bonus peuvent être modifiés. Un rang n'est pas un droit acquis à un revenu garanti.
        </Para>
      </Card>

      <Card title="6. Minage">
        <Para>
          Le minage est un gain quotidien limité à une session par jour et par membre. Il n'est pas disponible le samedi
          et le dimanche. LuxChain peut suspendre, modifier ou arrêter le minage à tout moment. Une utilisation
          automatisée (robots, scripts, comptes multiples) est interdite.
        </Para>
      </Card>

      <Card title="7. Retraits">
        <Items items={[
          "Un montant minimum et des frais de retrait sont affichés sur la page Retrait. Ils peuvent être modifiés.",
          "Les retraits sont traités manuellement par l'équipe, dans un délai raisonnable.",
          "Vous êtes seul responsable de l'adresse de réception indiquée. Une transaction crypto envoyée à une mauvaise adresse ou sur un mauvais réseau ne peut pas être annulée.",
          "LuxChain peut retenir un retrait en cas de soupçon de fraude, de vérification d'identité demandée ou de litige.",
        ]} />
      </Card>

      <Card title="8. Marché entre membres (P2P)">
        <Para>
          Le marché permet à des membres d'acheter et de vendre de l'USDT entre eux. LuxChain n'est pas partie aux
          transactions de paiement hors plateforme et ne détient pas les moyens de paiement échangés. Le vendeur bloque
          ses USDT dans son solde ; ils ne sont libérés qu'après confirmation de la réception du paiement. En cas de
          litige, LuxChain examine les preuves fournies et peut décider de libérer ou de rembourser, sans obligation de
          résultat. Ne payez jamais en dehors du cadre de la transaction. Les échanges de devises peuvent être soumis à
          une réglementation locale : c'est à vous de vérifier qu'ils sont autorisés dans votre pays.
        </Para>
      </Card>

      <Card title="9. Support">
        <Para>
          Le support répond dans les meilleurs délais, sans garantie de délai précis. Les demandes se font par les
          tickets du site ou par les canaux officiels indiqués sur la page Support. LuxChain ne demandera jamais
          votre mot de passe, votre phrase de récupération ou votre clé privée.
        </Para>
      </Card>

      <Card title="10. Risques">
        <Note>
          Les cryptomonnaies sont volatiles et peuvent perdre une grande partie de leur valeur. Le fonctionnement d'un
          système de parrainage peut ne pas générer de gain pour tous les membres. Participez uniquement avec des
          sommes que vous pouvez vous permettre de perdre. Rien sur ce site ne constitue un conseil financier ou juridique.
        </Note>
      </Card>

      <Card title="11. Comportements interdits">
        <Items items={[
          "Fraude, usurpation d'identité, faux paiements ou fausses preuves.",
          "Tentative d'accès aux comptes d'autrui ou aux systèmes du site.",
          "Harcèlement, propos haineux, spam ou publicité non autorisée.",
          "Contournement des règles, notamment par des outils automatisés.",
        ]} />
        <Para>En cas de manquement, LuxChain peut suspendre ou supprimer le compte, et conserver les preuves nécessaires.</Para>
      </Card>

      <Card title="12. Suspension et résiliation">
        <Para>
          Vous pouvez demander la fermeture de votre compte au support. LuxChain peut suspendre ou résilier un compte
          en cas de manquement à ces conditions. Les soldes restants sont traités selon la procédure de retrait, après
          vérification.
        </Para>
      </Card>

      <Card title="13. Responsabilité">
        <Para>
          Dans les limites autorisées par la loi, LuxChain n'est pas responsable des pertes liées à une erreur de
          l'utilisateur, à une panne des réseaux blockchain, à une interruption de service ou à une décision prise sur
          la base d'informations du site. La responsabilité totale de LuxChain est limitée aux sommes effectivement
          versées sur votre compte au cours des douze derniers mois.
        </Para>
      </Card>

      <Card title="14. Modifications">
        <Para>
          Ces conditions peuvent être modifiées. La version en vigueur est celle publiée sur le site. En cas de
          modification importante, vous serez informé par une notification.
        </Para>
      </Card>

      <Card title="15. Droit applicable">
        <Para>
          Ces conditions sont régies par le droit de [pays]. Tout litige sera soumis aux juridictions compétentes de
          [ville], sous réserve des règles impératives de protection des consommateurs de votre pays de résidence.
        </Para>
      </Card>
    </InfoPage>
  );
}
