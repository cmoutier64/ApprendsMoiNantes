import { DisponibilityDAO } from '@/dao/DisponibilityDao';

/**
 * @swagger
 * /api/disponibilities/profile/{profile_id}:
 *   get:
 *     tags:
 *       - Disponibilités
 *     summary: Récupérer les disponibilités d'un profil
 *     description: Retourne toutes les disponibilités d'un profil professeur à partir de son identifiant
 *     parameters:
 *       - in: path
 *         name: profile_id
 *         required: true
 *         description: ID du profil professeur
 *         schema:
 *           type: string
 *           example: "2"
 *     responses:
 *       200:
 *         description: Disponibilités récupérées avec succès
 *       400:
 *         description: profile_id manquant
 *       500:
 *         description: Server error
 */
export async function GET(req, { params }) {
  try {
    const { profile_id } = await params;
    
    if (!profile_id) {
      return new Response(JSON.stringify({ error: "profile_id manquant" }), { status: 400 });
    }

    const availabilities = await DisponibilityDAO.getByProfId(profile_id);
    
    if (!availabilities) {
      return new Response(JSON.stringify([]), { status: 200 }); // retourne un tableau vide si rien
    }
    
    return new Response(JSON.stringify(availabilities), { status: 200 });
  } catch (err) {
    console.error(`GET /api/disponibilities/profile/${profile_id} error:`, err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
