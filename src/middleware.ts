import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Session fermée après 15 minutes d'inactivité hors du site
const IDLE_LIMIT_MS = 15 * 60 * 1000
const ACTIVITY = 'lc_last_active'

// Pages et ressources qui ne demandent pas de contrôle d'inactivité
function isPublic(path: string) {
  return (
    path.startsWith('/api') ||
    path.startsWith('/auth') ||
    path === '/connexion' ||
    path === '/inscription' ||
    path === '/favicon.ico'
  )
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname
  let response = NextResponse.next({
    request: { headers: request.headers },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Rafraîchit la session si elle a expiré
  const { data: { user } } = await supabase.auth.getUser()

  // Inactivité : plus de 15 minutes sans page vue, on ferme la session
  if (user && !isPublic(path)) {
    const last = Number(request.cookies.get(ACTIVITY)?.value ?? 0)
    if (last && Date.now() - last > IDLE_LIMIT_MS) {
      const out = NextResponse.redirect(new URL('/connexion?expired=1', request.url))
      for (const c of request.cookies.getAll()) {
        if (c.name.startsWith('sb-')) out.cookies.delete(c.name)
      }
      out.cookies.delete(ACTIVITY)
      return out
    }
    // Chaque page vue remet le compteur d'inactivité à zéro
    response.cookies.set(ACTIVITY, String(Date.now()), {
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: 60 * 60 * 24,
    })
  }

  // Redirige vers la connexion si on accède au tableau de bord sans être connecté
  if (path.startsWith('/dashboard') && !user) {
    return NextResponse.redirect(new URL('/connexion', request.url))
  }

  // Si connecté, on ne peut pas revenir sur connexion/inscription
  if ((path === '/connexion' || path === '/inscription') && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
