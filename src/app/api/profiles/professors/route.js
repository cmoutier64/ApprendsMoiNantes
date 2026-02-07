import { ProfileDAO } from "@/dao/ProfileDao";

/**
 * @swagger
 * /api/profiles/professors:
 *   get:
 *     tags: 
 *       - Profils
 *     summary: Lister tous les profils de type PROFESSEUR
 *     description: Récupère uniquement les profils associés à des utilisateurs possédant le rôle PROFESSEUR.
 *     responses:
 *       200:
 *         description: Succès - Liste des profils professeurs retournée
 *       500:
 *         description: Server error
 */
export async function GET() {
  try {
    const professors = await ProfileDAO.getProfessors();
    return new Response(JSON.stringify(professors), { 
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("GET /profiles/professors error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}