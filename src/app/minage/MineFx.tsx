"use client";
// Visuel animé du minage : anneaux, particules, cœur qui tourne, barre vers le prochain minage.
import { useEffect, useState } from "react";
import s from "./minefx.module.css";

function untilMidnightUtc(now: Date) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const ms = Math.max(0, next - now.getTime());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return { text: [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":"), ratio: 1 - ms / 86400000 };
}

export default function MineFx({ doneToday }: { doneToday: boolean }) {
  const [t, setT] = useState({ text: "", ratio: 0 });
  useEffect(() => {
    if (!doneToday) return;
    const tick = () => setT(untilMidnightUtc(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [doneToday]);

  const particles = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div className={s.stage}>
      <div className={`${s.core} ${doneToday ? s.idle : s.active}`}>
        <span className={s.ring} />
        <span className={`${s.ring} ${s.r2}`} />
        <span className={`${s.ring} ${s.r3}`} />
        <svg className={s.hex} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 14 L44 36 H34 L40 50 L24 30 H33 Z" fill="#F3E1A6" />
        </svg>
        {!doneToday && particles.map((i) => (
          <span key={i} className={s.particle} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.23) % 2.4}s`, animationDuration: `${2.2 + (i % 5) * 0.3}s` }} />
        ))}
      </div>

      {doneToday ? (
        <>
          <p className={s.title}>Minage terminé</p>
          <p className={s.countdown}>{t.text}</p>
          <div className={s.track}><div className={s.fill} style={{ width: `${Math.round(t.ratio * 100)}%` }} /></div>
          <p className={s.text}>Le prochain minage sera disponible à minuit (UTC).</p>
        </>
      ) : (
        <p className={s.title}>Prêt à miner</p>
      )}
    </div>
  );
}
