import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const authRoutes = ['/login', '/signup'];
const baseRoutes = ['/', '/search'];
const publicPrefixes = ['/professor'];
const parentRoutes = ['/dashboard/children', '/dashboard/session-requests']
const professorRoutes = ['/dashboard/availabilities', '/dashboard/session-requests', '/dashboard/certification']
const adminRoutes = ['/dashboard/users', '/dashboard/certif-requests']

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
  if (authRoutes.includes(path) && session) {
    return NextResponse.redirect(new URL('/profil', req.url));
  }

  // 2. LA LOGIQUE DE ROUTE (Corrigée pour éviter les conflits)
  if (session) {
    // On définit si la route est "privée" pour un rôle
    const isParentRoute = parentRoutes.includes(path);
    const isProfessorRoute = professorRoutes.includes(path);
    const isAdminRoute = adminRoutes.includes(path);

    // Si c'est une route réservée (n'importe laquelle)
    if (isParentRoute || isProfessorRoute || isAdminRoute) {
      
      // On vérifie si l'utilisateur a le droit d'être ICI selon son rôle
      const canAccess = 
        (session.role === "PARENT" && isParentRoute) ||
        (session.role === "PROFESSOR" && isProfessorRoute) ||
        (session.role === "ADMIN" && isAdminRoute);

      // S'il n'a pas le droit -> Redirection
      if (!canAccess) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    }
  }

  return NextResponse.next();
}

// Matcher pour toutes les routes sauf fichiers statiques et API
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*$).*)'],
}

