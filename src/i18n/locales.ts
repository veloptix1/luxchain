// Langues proposées. Fichier sans import serveur : utilisable côté client.
export const LOCALES = ["fr", "en", "ar", "es"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_NAMES: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  ar: "العربية",
  es: "Español",
};
export const COOKIE = "lc_lang";
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");
