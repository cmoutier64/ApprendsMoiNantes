import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

/**
 * @module proxy
 * @description Middleware Next.js pour la protection des routes et le contrôle d'accès basé sur les rôles (RBAC).
 * S'exécute sur toutes les requêtes non-statiques et non-API grâce au `config.matcher`.
 *
 * Le token de session (`authToken`) est un JSON encodé en base64 contenant :
 * `{ id, profile_id, role, firstname, lastname, email }`.
 *
 * Règles appliquées :
 * - Routes non protégées (`/`, `/search`) : accessibles sans authentification.
 * - Routes d'authentification (`/login`, `/signup`) : redirigent vers `/profil` si déjà connecté.
 * - Routes protégées sans session : redirigent vers `/`.
 * - Routes réservées par rôle : redirigent vers `/dashboard` si le rôle ne correspond pas.
 */

/** Routes accessibles uniquement aux utilisateurs NON connectés */
const authRoutes = ['/login', '/signup'];

/** Routes accessibles à tous (connectés ou non) */
const baseRoutes = ['/', '/search'];
const publicPrefixes = ['/professor'];
const parentRoutes = ['/dashboard/children', '/dashboard/session-requests']

/** Routes réservées au rôle PROFESSOR */
const professorRoutes = ['/dashboard/availabilities', '/dashboard/session-requests', '/dashboard/certification']

/** Routes réservées au rôle ADMIN */
const adminRoutes = ['/dashboard/users', '/dashboard/certif-requests']

/**
 * Middleware de protection des routes.
 * Décide si la requête peut continuer ou doit être redirigée selon l'état de la session et le rôle.
 * @param {import('next/server').NextRequest} req - La requête entrante Next.js.
 * @returns {Promise<import('next/server').NextResponse>} La réponse : continuation ou redirection.
 */
export async function proxy(req) {
  const path = req.nextUrl.pathname;
  const token = (await cookies()).get('authToken')?.value;

  let session = null;
  if (token) {
    try {
      session = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
    } catch { session = null; }
  }

  const isPublic = baseRoutes.includes(path) || publicPrefixes.some(prefix => path.startsWith(prefix));

  // 1. Protection connexion (inchangé)
  if (!authRoutes.includes(path) && !isPublic && !session) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // Redirige les utilisateurs connectés hors des routes d'authentification
  if (authRoutes.includes(path) && session) {
    return NextResponse.redirect(new URL('/profil', req.url));
  }

  // Les comptes suspendus sont confinés à /compte-suspendu
  // Ils peuvent se connecter/déconnecter mais ne peuvent accéder à aucune autre page protégée
  if (session?.status === 'SUSPENDU' && path !== '/compte-suspendu' && !authRoutes.includes(path) && !isPublic) {
    return NextResponse.redirect(new URL('/compte-suspendu', req.url));
  }

  // Contrôle d'accès basé sur les rôles pour les routes réservées
  if (session) {
    const isParentRoute = parentRoutes.includes(path);
    const isProfessorRoute = professorRoutes.includes(path);
    const isAdminRoute = adminRoutes.includes(path);

    if (isParentRoute || isProfessorRoute || isAdminRoute) {
      const canAccess =
        (session.role === "PARENT" && isParentRoute) ||
        (session.role === "PROFESSOR" && isProfessorRoute) ||
        (session.role === "ADMIN" && isAdminRoute);

      if (!canAccess) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }
  }

  return NextResponse.next();
}

/**
 * Configuration du matcher Next.js.
 * Le middleware s'applique à toutes les routes sauf :
 * - les fichiers statiques (`_next/static`, `_next/image`)
 * - les routes API (`/api/...`)
 * - les fichiers avec extension (`.ico`, `.svg`, `.png`, etc.)
 */
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*$).*)'],
}
