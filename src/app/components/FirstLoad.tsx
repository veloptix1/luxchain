"use client";
// Affiche l'écran de chargement à l'ouverture du site, une seule fois par session.
import { useEffect, useState } from "react";
import BrandSplash from "./BrandSplash";

export default function FirstLoad() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("lc_splash_vu")) return;
      sessionStorage.setItem("lc_splash_vu", "1");
    } catch {
      /* Stockage indisponible : on affiche quand même l'écran */
    }
    setShow(true);
    const t = setTimeout(() => setShow(false), 2800);
    return () => clearTimeout(t);
  }, []);

  return show ? <BrandSplash fadeOut /> : null;
}
