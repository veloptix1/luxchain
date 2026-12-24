// Adresse du site telle que l'utilisateur la voit (domaine courant), pour les liens de parrainage.
import { headers } from "next/headers";

// Domaines autorisés : évite qu'un en-tête falsifié injecte un autre domaine dans les liens
const ALLOWED = [/^(www\.)?luxchain\.store$/, /\.vercel\.app$/, /^localhost(:\d+)?$/];

export async function getSiteUrl(): Promise<string> {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").toLowerCase();
  const proto = h.get("x-forwarded-proto") ?? "https";
  if (host && ALLOWED.some((re) => re.test(host))) {
    return `${proto}://${host}`;
  }
  return process.env.NEXT_PUBLIC_SITE_URL ?? "https://luxchain-prod.vercel.app";
}
