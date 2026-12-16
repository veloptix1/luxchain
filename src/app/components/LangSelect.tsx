"use client";
// Sélecteur de langue : enregistre le choix dans un cookie, puis recharge les pages serveur.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALES, LOCALE_NAMES, COOKIE, type Locale } from "@/i18n/locales";

export default function LangSelect() {
  const router = useRouter();
  const [lang, setLang] = useState<Locale>("fr");

  useEffect(() => {
    const v = document.cookie.split("; ").find((c) => c.startsWith(COOKIE + "="))?.split("=")[1];
    if (v && (LOCALES as readonly string[]).includes(v)) setLang(v as Locale);
  }, []);

  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12, fontWeight: 700, color: "#64748b", padding: "8px 10px" }}>
      Langue / Language
      <select
        value={lang}
        onChange={(e) => {
          document.cookie = `${COOKIE}=${e.target.value}; path=/; max-age=31536000; SameSite=Lax`;
          setLang(e.target.value as Locale);
          router.refresh();
        }}
        style={{ height: 44, borderRadius: 12, border: "1.5px solid #e4e8f0", padding: "0 12px", font: "inherit", fontSize: 15, color: "#0b1b3a", background: "#fff" }}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>{LOCALE_NAMES[l]}</option>
        ))}
      </select>
    </label>
  );
}
