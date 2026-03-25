import { ProfileDAO } from "@/dao/ProfileDao";

/**
 * @swagger
 * /api/profiles/professors/certified:
 *   get:
 *     tags: 
 *       - Profils
 *     summary: Lister tous les profils de type PROFESSOR et certifiés
 *     description: Récupère uniquement les profils associés à des utilisateurs possédant le rôle PROFESSOR qui ont la propriété is_certified à TRUE.
 *     responses:
 *       200:
 *         description: Succès - Liste des profils de professeurs certifiés retournée
 *       500:
 *         description: Error serveur
 */
export async function GET() {
  try {
    const certifiedProfessors = await ProfileDAO.getCertifiedProfessors();
    console.log(certifiedProfessors);
    return new Response(JSON.stringify(certifiedProfessors), { 
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    console.error("GET /profiles/professors/certified error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
