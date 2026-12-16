// Mes annonces P2P : créer, suivre le restant, annuler.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Note } from "../../components/InfoPage";
import { createOffer, cancelOffer } from "./actions";
import s from "../p2p.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string }> };

type Offer = {
  id: string; total: number | string; remaining: number | string; rate: number | string;
  fiat: string; payment_method: string; min_amount: number | string; status: string; created_at: string;
};

const num = (v: number | string) => Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 2 });

export default async function MesAnnonces({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: me } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  const { data } = await supabase
    .from("p2p_offers")
    .select("id, total, remaining, rate, fiat, payment_method, min_amount, status, created_at")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);
  const offers = (data ?? []) as Offer[];

  return (
    <InfoPage title="Mes annonces" icon="coins" eyebrow="Vendre de l’USDT">
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <div className={s.tabs}>
        <Link href="/p2p" className={s.tab}>Marché</Link>
        <Link href="/p2p/annonces" className={`${s.tab} ${s.tabOn}`}>Mes annonces</Link>
        <Link href="/p2p/transactions" className={s.tab}>Mes transactions</Link>
      </div>

      <Card title="Publier une annonce de vente">
        <form action={createOffer} className={s.filters}>
          <input className={s.input} name="total" inputMode="decimal" placeholder="Montant USDT" required />
          <input className={s.input} name="rate" inputMode="decimal" placeholder="Taux (ex. 610)" required />
          <input className={s.input} name="fiat" placeholder="Devise (ex. XOF)" defaultValue="USD" />
          <input className={s.input} name="min" inputMode="decimal" placeholder="Minimum par achat" defaultValue="1" />
          <input className={s.input} name="method" placeholder="Moyen de paiement (ex. Mobile money)" required style={{ gridColumn: "1 / -1" }} />
          <button type="submit" className={s.searchBtn}>Publier et bloquer les USDT</button>
        </form>
        <p className={s.meta}>Les USDT sont retirés de votre solde tant que l’annonce est ouverte. Le taux est fixé par vous.</p>
      </Card>

      <Card title="Mes annonces">
        {offers.length === 0 ? (
          <Note>Vous n’avez encore publié aucune annonce.</Note>
        ) : (
          <ul className={s.list}>
            {offers.map((o) => {
              const sold = Number(o.total) - Number(o.remaining);
              const pct = Math.min(100, (sold / Number(o.total)) * 100);
              return (
                <li key={o.id} className={s.offer}>
                  <div className={s.offerHead}>
                    <span className={s.seller}>{o.status === "open" ? "Ouverte" : "Fermée"}</span>
                    <span className={s.rate}>{Number(o.rate).toFixed(2)} {o.fiat} / USDT</span>
                  </div>
                  <div className={s.meta}>Paiement : {o.payment_method} · Minimum {num(o.min_amount)} USDT</div>
                  <div className={s.meta}>Restant : {num(o.remaining)} USDT sur {num(o.total)} · vendu {num(sold)}</div>
                  <div className={s.bar}><div className={s.fill} style={{ width: `${pct}%` }} /></div>
                  {o.status === "open" && Number(o.remaining) > 0 && (
                    <form action={cancelOffer}>
                      <input type="hidden" name="id" value={o.id} />
                      <button type="submit" className={s.cancelBtn}>Annuler et récupérer le restant</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </InfoPage>
  );
}
