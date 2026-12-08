"use client";

import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Le splash disparaît après 2.7 secondes (durée de l'animation)
    const timer = setTimeout(() => setHidden(true), 2700);
    return () => clearTimeout(timer);
  }, []);

  if (hidden) return null;

  return (
    <div className="splash" aria-hidden="true">
      <div className="sp-logo">
        <span className="sp-ring"></span>
        <span className="sp-ring b"></span>
        <svg className="sp-arc" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="66" fill="none" stroke="#C8A24A" strokeWidth="3" strokeLinecap="round" strokeDasharray="95 330" />
        </svg>
        <svg className="mark" viewBox="0 0 64 64">
          <path d="M32 3.5 56.5 17.7v28.6L32 60.5 7.5 46.3V17.7z" fill="#0D1F4A" stroke="#C8A24A" strokeWidth="3" strokeLinejoin="round" />
          <g transform="rotate(-30 32 32)" fill="none" strokeLinecap="round">
            <rect x="12" y="23.5" width="25" height="17" rx="8.5" stroke="#C8A24A" strokeWidth="4.5" />
            <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#0D1F4A" strokeWidth="9" />
            <rect x="27" y="23.5" width="25" height="17" rx="8.5" stroke="#fff" strokeWidth="4.5" />
          </g>
        </svg>
      </div>
      <div className="sp-word">Lux<i>Chain</i></div>
      <div className="sp-tag">Chargement sécurisé</div>
      <div className="sp-bar"><i></i></div>
    </div>
  );
}
