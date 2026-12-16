"use client";
// Compte à rebours jusqu'à minuit UTC et bouton de minage.
import { useEffect, useState } from "react";
import { mine } from "./actions";
import s from "./minage.module.css";

function untilMidnightUtc(now: Date) {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  const ms = Math.max(0, next - now.getTime());
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  return [h, m, sec].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function MineButton({ doneToday }: { doneToday: boolean }) {
  const [left, setLeft] = useState("");
  useEffect(() => {
    if (!doneToday) return;
    setLeft(untilMidnightUtc(new Date()));
    const id = setInterval(() => setLeft(untilMidnightUtc(new Date())), 1000);
    return () => clearInterval(id);
  }, [doneToday]);

  return (
    <div className={s.wrap}>
      <div className={`${s.orb} ${doneToday ? "" : s.orbOn}`}>
        <svg className={s.icon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      </div>
      {doneToday ? (
        <>
          <p className={s.title}>Minage fait aujourd’hui</p>
          <p className={s.countdown}>{left}</p>
          <p className={s.text}>Le prochain minage sera disponible à minuit (UTC).</p>
        </>
      ) : (
        <>
          <p className={s.title}>Prêt à miner</p>
          <p className={s.text}>Un minage par jour. Le gain est ajouté à votre solde.</p>
          <form action={mine} style={{ width: "100%", display: "flex", justifyContent: "center" }}>
            <button type="submit" className={s.btn}>Miner maintenant</button>
          </form>
        </>
      )}
    </div>
  );
}
