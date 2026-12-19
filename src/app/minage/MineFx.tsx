"use client";
// Visuel du minage : cœur animé, étapes, jetons USDT. Aucun montant affiché.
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

type Labels = { s1: string; s2: string; s3: string; s4: string; done: string; nextAt: string; inProgress: string; ready: string };

export default function MineFx({ doneToday, mining = false, labels }: { doneToday: boolean; mining?: boolean; labels: Labels }) {
  const [t, setT] = useState({ text: "", ratio: 0 });
  const [step, setStep] = useState(0);
  const STEPS = [labels.s1, labels.s2, labels.s3, labels.s4];

  useEffect(() => {
    if (!doneToday) return;
    const tick = () => setT(untilMidnightUtc(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [doneToday]);

  useEffect(() => {
    if (!mining) { setStep(0); return; }
    setStep(1);
    const timers = [
      setTimeout(() => setStep(2), 900),
      setTimeout(() => setStep(3), 1800),
      setTimeout(() => setStep(4), 2600),
    ];
    return () => timers.forEach(clearTimeout);
  }, [mining]);

  const tokens = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className={s.stage}>
      <div className={`${s.core} ${doneToday ? s.idle : s.active} ${mining ? s.hammer : ""}`}>
        <span className={`${s.ring} ${s.r1}`} />
        <span className={`${s.ring} ${s.r2}`} />
        <span className={`${s.ring} ${s.r3}`} />
        <svg className={s.hex} viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 14 L44 36 H34 L40 50 L24 30 H33 Z" fill="#F3E1A6" />
        </svg>
        {mining && tokens.map((i) => (
          <span key={i} className={s.token} style={{ animationDelay: `${i * 0.28}s` }}>
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="#26A17B" />
              <path d="M7 8h10v2.2h-3.9V17h-2.2v-6.8H7z" fill="#fff" />
            </svg>
          </span>
        ))}
        {!doneToday && !mining && Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={s.particle} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.23) % 2.4}s` }} />
        ))}
      </div>

      {mining && (
        <ul className={s.steps} aria-live="polite">
          {STEPS.map((label, i) => (
            <li key={label} className={i < step ? s.stepDone : i === step ? s.stepNow : s.stepTodo}>
              <span className={s.dot} />{label}
            </li>
          ))}
        </ul>
      )}

      {doneToday ? (
        <>
          <p className={s.title}>{labels.done}</p>
          <p className={s.countdown}>{t.text}</p>
          <div className={s.track}><div className={s.fill} style={{ width: `${Math.round(t.ratio * 100)}%` }} /></div>
          <p className={s.text}>{labels.nextAt}</p>
        </>
      ) : (
        <p className={s.title}>{mining ? labels.inProgress : labels.ready}</p>
      )}
    </div>
  );
}
