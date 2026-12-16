"use client";
// Traduction côté client : lit le cookie de langue.
import { useEffect, useState } from "react";
import { COOKIE, LOCALES, type Locale } from "./locales";
import { translate } from "./dict";

export function useT() {
  const [locale, setLocale] = useState<Locale>("fr");
  useEffect(() => {
    const v = document.cookie.split("; ").find((c) => c.startsWith(COOKIE + "="))?.split("=")[1];
    if (v && (LOCALES as readonly string[]).includes(v)) setLocale(v as Locale);
  }, []);
  return (key: string) => translate(locale, key);
}
