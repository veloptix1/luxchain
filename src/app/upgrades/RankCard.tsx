// Carte d'un rang : illustration, seuil, et ce que le membre gagne en l'atteignant.
import RankIcon from "./RankIcon";
import s from "./journey.module.css";

type Rank = {
  level: number; name: string; referrals_required: number;
  upgrade_cost: number | string | null;
  reward_self: number | string | null;
  reward_parent: number | string | null;
  bonus?: number | string | null;
};

const money = (v: number | string | null | undefined) =>
  v == null ? null : Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " $";

export default function RankCard({ r, unlocked, isCurrent, delay }: { r: Rank; unlocked: boolean; isCurrent: boolean; delay: number }) {
  const bonus = Number(r.bonus ?? 0);
  const gains: { label: string; value: string }[] = [];
  if (bonus > 0) gains.push({ label: "Bonus à l'atteinte", value: money(bonus)! });
  if (r.reward_self != null && Number(r.reward_self) > 0) gains.push({ label: "Gain « vous »", value: money(r.reward_self)! });
  if (r.reward_parent != null && Number(r.reward_parent) > 0) gains.push({ label: "Gain « parrain »", value: money(r.reward_parent)! });

  return (
    <article
      className={`${s.card} ${unlocked ? s.on : ""} ${isCurrent ? s.current : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className={s.cardTop}>
        <div className={s.badge}>
          <RankIcon level={r.level} unlocked={unlocked} size={isCurrent ? 64 : 52} />
          {isCurrent && <span className={s.pulse} aria-hidden="true" />}
        </div>
        <div className={s.cardInfo}>
          <span className={s.level}>Niveau {r.level}</span>
          <span className={s.name}>{r.name}</span>
          <span className={s.meta}>{r.referrals_required} filleuls directs</span>
        </div>
      </div>

      <div className={s.cardRow}>
        <span className={s.label}>Coût d’upgrade</span>
        <span className={s.value}>{money(r.upgrade_cost) ?? "—"}</span>
      </div>

      {gains.length > 0 ? gains.map((g) => (
        <div key={g.label} className={s.cardRow}>
          <span className={s.label}>{g.label}</span>
          <span className={s.gain}>{g.value}</span>
        </div>
      )) : (
        <div className={s.cardRow}>
          <span className={s.label}>Gain à l’atteinte</span>
          <span className={s.muted}>Non défini</span>
        </div>
      )}
    </article>
  );
}
