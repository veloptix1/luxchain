// Lecture de la langue choisie (cookie), côté serveur.
import { cookies } from "next/headers";
import { LOCALES, COOKIE, type Locale } from "./locales";

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(COOKIE)?.value ?? "";
  return (LOCALES as readonly string[]).includes(v) ? (v as Locale) : "fr";
}
