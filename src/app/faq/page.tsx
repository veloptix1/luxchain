// FAQ : questions fréquentes sur le compte, l'activation, le parrainage, le minage, les retraits et le P2P.
import InfoPage, { Card, Faq } from "../components/InfoPage";

const SECTIONS: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: "Compte et connexion",
    items: [
      { q: "Pourquoi mes champs ne se remplissent-ils plus automatiquement ?", a: "C'est un choix de sécurité. Saisissez vos identifiants vous-même à chaque connexion." },
      { q: "Ma session s'est fermée tout seul. Pourquoi ?", a: "Par sécurité, la session se ferme après 15 minutes sans activité sur le site. Reconnectez-vous simplement." },
      { q: "J'ai oublié mon mot de passe.", a: "Utilisez le lien « Mot de passe oublié » sur la page de connexion. Le lien de réinitialisation est envoyé par e-mail." },
      { q: "Puis-je changer ma photo de profil ?", a: "Oui, depuis la page Profil. Formats acceptés : JPG, PNG ou WebP, 2 Mo maximum." },
    ],
  },
  {
    title: "Activation",
    items: [
      { q: "Comment activer mon compte ?", a: "Choisissez la monnaie de paiement sur la page Activer et envoyez le montant indiqué à l'adresse affichée. Le paiement est vérifié sur la blockchain, puis votre compte est activé." },
      { q: "Combien coûte l'activation ?", a: "5 $ en équivalent crypto, montant fixé par LuxChain et affiché sur la page Activer." },
      { q: "Quelles monnaies sont acceptées ?", a: "USDT (BEP20), BNB, Bitcoin, Solana, Ethereum et XRP, selon les moyens activés par l'administrateur." },
      { q: "Mon paiement est envoyé mais mon compte n'est pas activé.", a: "Une transaction doit être confirmée sur la blockchain avant l'activation, ce qui prend quelques minutes. Vérifiez le réseau et l'adresse utilisés. Si le problème persiste, ouvrez un ticket de support avec le hash de la transaction." },
      { q: "J'ai envoyé le mauvais montant ou sur le mauvais réseau.", a: "Contactez le support immédiatement avec le hash de la transaction. Un envoi sur un mauvais réseau ou vers une mauvaise adresse peut être difficile, voire impossible, à récupérer." },
    ],
  },
  {
    title: "Parrainage et gains",
    items: [
      { q: "Comment gagner des commissions ?", a: "Partagez votre lien de parrainage depuis le tableau de bord, la page Inviter ou le profil. Chaque membre activé dans vos trois niveaux vous rapporte une commission." },
      { q: "Pourquoi mon solde ne bouge pas ?", a: "Les commissions apparaissent à l'activation d'un filleul. Consultez la page Historique et la page Réseau pour voir le détail." },
      { q: "Qu'est-ce qu'un filleul actif ?", a: "Un membre que vous avez invité et dont le compte est activé. Un compte inscrit mais non activé ne compte pas." },
      { q: "Comment fonctionnent les rangs ?", a: "Votre rang dépend du nombre de filleuls directs actifs. Le tableau des rangs est affiché sur la page Mises à niveau, avec les bonus éventuels." },
      { q: "Mon lien de parrainage fonctionne-t-il sur tous les domaines ?", a: "Oui. Le lien reprend le domaine sur lequel vous êtes connecté." },
    ],
  },
  {
    title: "Minage",
    items: [
      { q: "Comment miner ?", a: "Ouvrez la page Minage et appuyez sur « Miner maintenant ». Vous pouvez miner une fois par jour." },
      { q: "Pourquoi le minage est-il indisponible le week-end ?", a: "Le minage est fermé le samedi et le dimanche. Il rouvre le lundi." },
      { q: "À quelle heure le minage se réinitialise-t-il ?", a: "À minuit UTC. Le compte à rebours sur la page Minage indique le temps restant." },
      { q: "Le minage peut-il être désactivé ?", a: "Oui, LuxChain peut suspendre le minage à tout moment. Vous serez informé sur la page Notifications." },
    ],
  },
  {
    title: "Retraits",
    items: [
      { q: "Quel est le montant minimum de retrait ?", a: "Le minimum et les frais sont affichés sur la page Retrait. Ils peuvent être modifiés." },
      { q: "Combien de temps prend un retrait ?", a: "Les retraits sont traités manuellement. Vous êtes notifié à chaque étape : demande reçue, retrait envoyé ou retrait refusé." },
      { q: "Que se passe-t-il si mon retrait est refusé ?", a: "Le montant est rendu à votre solde, et le motif apparaît dans vos notifications." },
      { q: "Vérifiez-vous mon adresse de réception ?", a: "Vous êtes responsable de l'adresse indiquée. Vérifiez-la attentivement avant de confirmer : un envoi vers une mauvaise adresse ne peut pas être annulé." },
    ],
  },
  {
    title: "Marché P2P",
    items: [
      { q: "Comment acheter de l'USDT sur le marché ?", a: "Choisissez une annonce, indiquez le montant, puis payez le vendeur avec le moyen indiqué. Déclarez votre paiement avec une preuve avant la fin du délai." },
      { q: "Pourquoi mes USDT sont-ils bloqués quand je vends ?", a: "Le montant est mis en séquestre tant que l'annonce est ouverte ou que la transaction n'est pas terminée. Il est libéré à l'acheteur après confirmation du paiement, ou rendu si l'annonce est annulée." },
      { q: "Le vendeur n'a pas libéré mes USDT après mon paiement.", a: "Ouvrez un litige depuis la page Mes transactions, avec les preuves de paiement. L'administrateur examinera le dossier." },
      { q: "Que faire en cas d'arnaque ?", a: "Ne payez jamais en dehors de la transaction. Signalez immédiatement au support. LuxChain ne peut pas annuler un paiement déjà effectué entre deux personnes." },
    ],
  },
  {
    title: "Support et sécurité",
    items: [
      { q: "Comment contacter le support ?", a: "Ouvrez un ticket depuis la page Support : vous recevez les réponses sur la page du ticket et dans vos notifications." },
      { q: "LuxChain me demandera-t-il mon mot de passe ou ma phrase de récupération ?", a: "Jamais. Ne partagez ces informations avec personne, même si la personne prétend venir de LuxChain." },
      { q: "Mes données sont-elles protégées ?", a: "Les connexions sont chiffrées, les mots de passe sont protégés, et les accès à la base sont restreints. Consultez la politique de confidentialité pour le détail." },
    ],
  },
];

export default function FAQ() {
  return (
    <InfoPage title="FAQ" icon="faq" eyebrow="Questions fréquentes">
      {SECTIONS.map((sec) => (
        <Card key={sec.title} title={sec.title}>
          <Faq items={sec.items} />
        </Card>
      ))}
    </InfoPage>
  );
}
