import InfoPage, { Card, Faq } from "../components/InfoPage";

export default function FAQ() {
  return (
    <InfoPage title="FAQ" icon="faq" eyebrow="Questions fréquentes">
      <Card>
        <Faq
          items={[
            {
              q: "Comment activer mon compte ?",
              a: "Choisissez la monnaie, envoyez le montant à l’adresse affichée, puis collez le hash de votre transaction. L’administrateur vérifie le paiement et active votre compte.",
            },
            {
              q: "Combien de temps prend l’activation ?",
              a: "La vérification est faite manuellement. Le délai dépend du traitement des demandes par l’équipe.",
            },
            {
              q: "Quelles monnaies acceptez-vous ?",
              a: "USDT (BEP20), BNB, Bitcoin, Solana, Ethereum et XRP, selon les moyens activés par l’administrateur.",
            },
            {
              q: "Pourquoi mon solde ne bouge pas ?",
              a: "Les commissions apparaissent quand vos filleuls sont actifs. Consultez la page Mon réseau pour voir le détail.",
            },
            {
              q: "Comment gagner des commissions ?",
              a: "Partagez votre lien de parrainage depuis votre profil ou votre tableau de bord. Chaque membre actif de votre réseau vous rapporte une commission.",
            },
          ]}
        />
      </Card>
    </InfoPage>
  );
}
