import { UserDAO } from "@/dao/UserDao";
import { cookies } from "next/headers";

/**
 * @swagger
 * /api/users/logout:
 *   get:
 *     tags:
 *       - Utilisateurs
 *     summary: Déconnexion d’un utilisateur
 *     description: Supprime le cookie de session pour déconnecter l’utilisateur
 *     responses:
 *       200:
 *         description: Déconnexion réussie, cookie supprimé
 *       500:
 *         description: Erreur serveur
 */
// GET /api/users/login
export async function GET() {
  try {
    (await cookies()).delete("authToken")
    return new Response(JSON.stringify({}), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
