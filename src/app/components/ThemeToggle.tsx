"use client";
// Choix du thème clair ou sombre. Enregistré dans un cookie, appliqué au rendu suivant.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/i18n/useT";

type Theme = "light" | "dark";

export default function ThemeToggle() {
  const t = useT();
  const router = useRouter();
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const v = document.cookie.split("; ").find((c) => c.startsWith("lc_theme="))?.split("=")[1];
    if (v === "dark" || v === "light") setTheme(v);
  }, []);

  function choose(th: Theme) {
    document.cookie = `lc_theme=${th}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.dataset.theme = th;
    setTheme(th);
    router.refresh();
  }

  const btn = (th: Theme, label: string) => (
    <button
      type="button"
      aria-pressed={theme === th}
      onClick={() => choose(th)}
      style={{
        height: 40, borderRadius: 12, font: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer",
        border: theme === th ? "1.5px solid #c8a24a" : "1.5px solid #e4e8f0",
        background: theme === th ? "#0b1b3a" : "#fff",
        color: theme === th ? "#f3e1a6" : "#0b1b3a",
      }}
    >
      {label}
    </button>
  );

  return (
    <div role="group" aria-label={t("nav.theme")} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 10px" }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: "#64748b" }}>{t("nav.theme")}</span>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {btn("light", t("theme.light"))}
        {btn("dark", t("theme.dark"))}
      </div>
    </div>
  );
}
