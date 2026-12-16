"use client";
// Parcours animé des rangs : barre de progression, rangs qui s'allument, rang actuel mis en avant.
import { useEffect, useState } from "react";
import RankCard from "./RankCard";
import s from "./journey.module.css";

type Rank = { level: number; name: string; referrals_required: number; upgrade_cost: number | string | null; reward_self: number | string | null; reward_parent: number | string | null; bonus?: number | string | null };

export default function Journey({ ranks, currentLevel, refs }: { ranks: Rank[]; currentLevel: number; refs: number }) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const max = ranks[ranks.length - 1]?.referrals_required || 1;
  const pct = Math.min(100, (refs / max) * 100);

  return (
    <div className={s.journey}>
      <div className={s.track}>
        <div className={s.fill} style={{ width: ready ? `${pct}%` : "0%" }} />
      </div>
      <div className={s.steps}>
        {ranks.map((r, i) => (
          <RankCard
            key={r.level}
            r={r}
            unlocked={r.level <= currentLevel}
            isCurrent={r.level === currentLevel}
            delay={i * 90}
          />
        ))}
      </div>
    </div>
  );
}
