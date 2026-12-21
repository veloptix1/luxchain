// Expiration de session après 15 minutes d'inactivité hors du site.
// Chaque page vue met à jour un cookie d'activité. S'il est absent ou trop vieux, la session est fermée.
import { NextResponse, type NextRequest } from "next/server";

const LIMIT_MS = 15 * 60 * 1000;
const ACTIVITY = "lc_last_active";

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Pages publiques et ressources : pas de contrôle
  if (
    path.startsWith("/_next") || path.startsWith("/api") || path === "/favicon.ico" ||
    path.startsWith("/auth") || path === "/connexion" || path === "/inscription" ||
    /\.(png|jpe?g|svg|webp|ico|css|js)$/.test(path)
  ) {
    return NextResponse.next();
  }

  const hasSession = req.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.endsWith("-auth-token"));
  const last = Number(req.cookies.get(ACTIVITY)?.value ?? 0);
  const res = NextResponse.next();

  if (hasSession) {
    if (last && Date.now() - last > LIMIT_MS) {
      // Session expirée : on supprime les cookies Supabase et on renvoie vers la connexion
      const out = NextResponse.redirect(new URL("/connexion?expired=1", req.url));
      for (const c of req.cookies.getAll()) {
        if (c.name.startsWith("sb-")) out.cookies.delete(c.name);
      }
      out.cookies.delete(ACTIVITY);
      return out;
    }
    res.cookies.set(ACTIVITY, String(Date.now()), { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 });
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image).*)"] };
