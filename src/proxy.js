import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const authRoutes = ['/login', '/signup'];
const baseRoutes = ['/', '/search'];
const parentRoutes = ['/profil/enfants', '/profil/reservations']
export async function proxy(req) {
  const path = req.nextUrl.pathname;

  // Récupère le token
  const token = (await cookies()).get('authToken')?.value;

  let session = null;
  if (token) {
    try {
      session = JSON.parse(Buffer.from(token, 'base64').toString('utf-8'));
    } catch {
      session = null;
    }
  }

  // Si route protégée et pas connecté → redirect login
  if ((!authRoutes.includes(path) && !(baseRoutes.includes(path))) && !session) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // Si route publique et déjà connecté → redirect profil
  if (authRoutes.includes(path) && session) {
    return NextResponse.redirect(new URL('/profil', req.url));
  }

  //PARENT
  if (parentRoutes.includes(path) && session.role != "PARENT") {
    return NextResponse.redirect(new URL('/profil', req.url));
  }

  return NextResponse.next();
}

// Matcher pour toutes les routes sauf fichiers statiques et API
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*$).*)'],
}

