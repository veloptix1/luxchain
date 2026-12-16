// Marché P2P : annonces de vente ouvertes, filtres, achat, avertissement de sécurité.
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InfoPage, { Card, Note } from "../components/InfoPage";
import { buyFromOffer } from "./actions";
import s from "./p2p.module.css";

type Props = { searchParams: Promise<{ ok?: string; err?: string; method?: string; min?: string; max?: string }> };

type Offer = {
  id: string; total: number | string; remaining: number | string; rate: number | string;
  fiat: string; payment_method: string; min_amount: number | string; seller_id: string;
};

const num = (v: number | string) => Number(v).toLocaleString("fr-FR", { maximumFractionDigits: 2 });

export default async function P2P({ searchParams }: Props) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/connexion");
  const { data: me } = await supabase.from("profiles").select("is_active").eq("id", user.id).single();
  if (!me?.is_active) redirect("/activer");

  let q = supabase
    .from("p2p_offers")
    .select("id, total, remaining, rate, fiat, payment_method, min_amount, seller_id")
    .eq("status", "open")
    .gt("remaining", 0)
    .neq("seller_id", user.id)
    .order("rate", { ascending: true })
    .limit(50);

  if (sp.method?.trim()) q = q.ilike("payment_method", `%${sp.method.trim().replace(/[%,()]/g, "")}%`);
  if (sp.min && Number(sp.min) > 0) q = q.gte("remaining", Number(sp.min));
  if (sp.max && Number(sp.max) > 0) q = q.lte("remaining", Number(sp.max));

  const { data } = await q;
  const offers = (data ?? []) as Offer[];

  return (
    <InfoPage title="Marché P2P" icon="coins" eyebrow="Acheter et vendre de l’USDT">
      {sp.ok && <p className={s.ok} role="status">{sp.ok}</p>}
      {sp.err && <p className={s.err} role="alert">{sp.err}</p>}

      <div className={s.tabs}>
        <Link href="/p2p" className={`${s.tab} ${s.tabOn}`}>Marché</Link>
        <Link href="/p2p/annonces" className={s.tab}>Mes annonces</Link>
        <Link href="/p2p/transactions" className={s.tab}>Mes transactions</Link>
      </div>

      <Card title="Filtrer">
        <form method="get" className={s.filters}>
          <input className={s.input} name="method" placeholder="Moyen de paiement" defaultValue={sp.method ?? ""} />
          <input className={s.input} name="min" inputMode="decimal" placeholder="Montant min (USDT)" defaultValue={sp.min ?? ""} />
          <input className={s.input} name="max" inputMode="decimal" placeholder="Montant max (USDT)" defaultValue={sp.max ?? ""} />
          <button type="submit" className={s.searchBtn}>Rechercher</button>
        </form>
      </Card>

      <div className={s.disclaimer}>
        Ne libérez jamais vos USDT avant d’avoir reçu le paiement. Ne payez jamais hors du cadre de la transaction. LuxChain peut arbitrer un litige, mais ne peut pas annuler un paiement effectué.
      </div>

      {offers.length === 0 ? (
        <Note>Aucune annonce ne correspond pour le moment.</Note>
      ) : (
        <ul className={s.list}>
          {offers.map((o) => {
            const pct = Math.min(100, ((Number(o.total) - Number(o.remaining)) / Number(o.total)) * 100);
            return (
              <li key={o.id} className={s.offer}>
                <div className={s.offerHead}>
                  <span className={s.seller}>Vendeur membre</span>
                  <span className={s.rate}>{Number(o.rate).toFixed(2)} {o.fiat} / USDT</span>
                </div>
                <div className={s.meta}>Paiement : {o.payment_method} · Minimum {num(o.min_amount)} USDT</div>
                <div className={s.meta}>Disponible : {num(o.remaining)} USDT sur {num(o.total)}</div>
                <div className={s.bar}><div className={s.fill} style={{ width: `${pct}%` }} /></div>
                <form action={buyFromOffer} className={s.buyRow}>
                  <input type="hidden" name="offer" value={o.id} />
                  <input className={s.input} name="amount" inputMode="decimal" placeholder={`Entre ${num(o.min_amount)} et ${num(o.remaining)}`} required />
                  <button type="submit" className={s.buyBtn}>Acheter</button>
                </form>
              </li>
            );
          })}
        </ul>
      )}
    </InfoPage>
  );
}
