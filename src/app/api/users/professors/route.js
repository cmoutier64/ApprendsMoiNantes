import { UserDAO } from "@/dao/UserDao";

/**
 * @swagger
 * /api/users/professors:
 *   get:
 *     tags: 
 *       - Utilisateurs
 *     summary: Lister tous les professeurs
 *     description: Récupère uniquement les utilisateurs possédant le rôle PROFESSEUR.
 *     responses:
 *       200:
 *         description: Succès - Liste des professeurs retournée
 *       500:
 *         description: Server error
 */
export async function GET() {
  try {
    const professors = await UserDAO.getProfessors();
    return new Response(JSON.stringify(professors), { 
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("GET /users/professors error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}