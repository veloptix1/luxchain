"use client";
// Surveille la connexion. Affiche la page hors connexion quand l'appareil est hors ligne.
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function NetworkStatus() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const surCoupure = () => {
      if (pathname !== "/hors-connexion") router.push("/hors-connexion");
    };
    const surRetour = () => {
      if (pathname === "/hors-connexion") router.replace("/dashboard");
    };

    window.addEventListener("offline", surCoupure);
    window.addEventListener("online", surRetour);
    // Au chargement de la page, si l'appareil est déjà hors ligne
    if (!navigator.onLine) surCoupure();

    return () => {
      window.removeEventListener("offline", surCoupure);
      window.removeEventListener("online", surRetour);
    };
  }, [pathname, router]);

  return null;
}
