// Mes transactions P2P : achats et ventes, statut, minuteur et actions selon le rôle.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Note } from "../../components/InfoPage";
import { markPaid, release, cancelTrade, openDispute } from "./actions";
import s from "../p2p.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type Trade = {
  id: string; amount: number | string; rate: number | string; fiat: string;
  status: string; proof: string | null; dispute: string | null;
  expires_at: string; created_at: string; buyer_id: string; seller_id: string;
};

const num = (v: number | string) => Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 2 });

const STATUS: Record<string, string> = {
  pending_payment: "En attente de paiement",
  paid: "Paiement déclaré",
  released: "Terminée",
  disputed: "Litige en cours",
  cancelled: "Annulée",
  expired: "Expirée",
  refunded: "Remboursée",
};

export default async function MesTransactions({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: me } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  const { data } = await supabase
    .from("p2p_trades")
    .select("id, amount, rate, fiat, status, proof, dispute, expires_at, created_at, buyer_id, seller_id")
    .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
    .order("created_at", { ascending: false })
    .limit(50);
  const trades = (data ?? []) as Trade[];
  const now = Date.now();

  return (
    <InfoPage title="Mes transactions" icon="tasks" eyebrow="Achats et ventes">
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <div className={s.tabs}>
        <Link href="/p2p" className={s.tab}>Marché</Link>
        <Link href="/p2p/annonces" className={s.tab}>Mes annonces</Link>
        <Link href="/p2p/transactions" className={`${s.tab} ${s.tabOn}`}>Mes transactions</Link>
      </div>

      {trades.length === 0 ? (
        <Note>Aucune transaction pour le moment.</Note>
      ) : (
        <ul className={s.list}>
          {trades.map((t) => {
            const isBuyer = t.buyer_id === user.id;
            const left = Math.max(0, Math.floor((new Date(t.expires_at).getTime() - now) / 60000));
            const expired = new Date(t.expires_at).getTime() < now;
            return (
              <li key={t.id} className={s.offer}>
                <div className={s.offerHead}>
                  <span className={s.seller}>{isBuyer ? "Achat" : "Vente"} · {num(t.amount)} USDT</span>
                  <span className={s.rate}>{Number(t.rate).toFixed(2)} {t.fiat}</span>
                </div>
                <div className={s.meta}>Statut : {STATUS[t.status] ?? t.status}</div>
                {t.status === "pending_payment" && !expired && (
                  <div className={s.meta}>Délai restant : {left} min</div>
                )}
                {t.proof && <div className={s.meta}>Preuve : {t.proof}</div>}
                {t.dispute && <div className={s.meta}>Motif du litige : {t.dispute}</div>}

                {isBuyer && t.status === "pending_payment" && !expired && (
                  <form action={markPaid} className={s.stack}>
                    <input type="hidden" name="id" value={t.id} />
                    <input className={s.input} name="proof" placeholder="Référence ou capture du paiement" required />
                    <button type="submit" className={s.buyBtn}>J’ai payé</button>
                  </form>
                )}

                {!isBuyer && t.status === "paid" && (
                  <form action={release}>
                    <input type="hidden" name="id" value={t.id} />
                    <button type="submit" className={s.buyBtn}>J’ai reçu le paiement : libérer</button>
                  </form>
                )}

                {isBuyer && t.status === "pending_payment" && (
                  <form action={cancelTrade}>
                    <input type="hidden" name="id" value={t.id} />
                    <button type="submit" className={s.cancelBtn}>Annuler l’achat</button>
                  </form>
                )}

                {(t.status === "paid" || t.status === "disputed") && t.status === "paid" && (
                  <form action={openDispute} className={s.stack}>
                    <input type="hidden" name="id" value={t.id} />
                    <input className={s.input} name="reason" placeholder="Décrivez le problème" required />
                    <button type="submit" className={s.cancelBtn}>Ouvrir un litige</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </InfoPage>
  );
}
