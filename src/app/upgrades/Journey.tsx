"use client";
// Parcours animé des rangs : barre de progression, rangs qui s'allument, rang actuel mis en avant.
import { useEffect, useState } from "react";
import RankIcon from "./RankIcon";
import s from "./journey.module.css";

type Rank = { level: number; name: string; referrals_required: number; upgrade_cost: number | string | null };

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
        {ranks.map((r, i) => {
          const unlocked = r.level <= currentLevel;
          const isCurrent = r.level === currentLevel;
          return (
            <div
              key={r.level}
              className={`${s.step} ${unlocked ? s.on : ""} ${isCurrent ? s.current : ""}`}
              style={{ transitionDelay: `${i * 90}ms`, opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(14px)" }}
            >
              <div className={s.badge}>
                <RankIcon level={r.level} unlocked={unlocked} size={isCurrent ? 64 : 48} />
                {isCurrent && <span className={s.pulse} aria-hidden="true" />}
              </div>
              <span className={s.name}>{r.name}</span>
              <span className={s.meta}>{r.referrals_required} filleuls</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
