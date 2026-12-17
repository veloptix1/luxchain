// Un rang, dans son propre bloc : illustration, nom, seuil, coût et gains. Largeur fluide, rien ne déborde.
import RankIcon from "./RankIcon";

type Rank = {
  level: number; name: string; referrals_required: number;
  upgrade_cost: number | string | null; reward_self: number | string | null;
  reward_parent: number | string | null; bonus?: number | string | null;
};

const money = (v: number | string | null | undefined) =>
  v == null || Number(v) === 0 ? null : Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";

export default function RankItem({ r, state }: { r: Rank; state: "done" | "current" | "next" | "locked" }) {
  const gains = [
    { label: "Bonus à l’atteinte", value: money(r.bonus) },
    { label: "Gain « vous »", value: money(r.reward_self) },
    { label: "Gain « parrain »", value: money(r.reward_parent) },
  ].filter((g) => g.value);

  const badge = { done: "Atteint", current: "Votre rang", next: "Prochain", locked: "À venir" }[state];

  return (
    <article className={`rk rk-${state}`}>
      <div className="rk-head">
        <div className="rk-icon"><RankIcon level={r.level} unlocked={state !== "locked"} size={56} /></div>
        <div className="rk-title">
          <span className="rk-level">Niveau {r.level} · {badge}</span>
          <span className="rk-name">{r.name}</span>
          <span className="rk-req">{r.referrals_required} filleuls directs</span>
        </div>
      </div>
      <div className="rk-rows">
        <div className="rk-row"><span>Coût d’upgrade</span><strong>{money(r.upgrade_cost) ?? "—"}</strong></div>
        {gains.length > 0 ? gains.map((g) => (
          <div key={g.label} className="rk-row"><span>{g.label}</span><strong className="rk-gain">{g.value}</strong></div>
        )) : (
          <div className="rk-row"><span>Gain à l’atteinte</span><em>Non défini</em></div>
        )}
      </div>
    </article>
  );
}
