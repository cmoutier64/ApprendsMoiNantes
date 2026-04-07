import { ProfileDAO } from '@/dao/ProfileDao';

/**
 * @swagger
 * /api/profiles/{id}/sessions:
 *   get:
 *     tags:
 *       - Profils
 *     summary: Récupérer les sessions d’un profil
 *     description: Retourne toutes les sessions associées à un profil
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Liste des sessions
 *       404:
 *         description: Profil non trouvé
 *       500:
 *         description: Server error
 */
// GET /api/profiles/[id]/sessions
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const profile = await ProfileDAO.getById(id);
    if (!profile) {
      return new Response(
        JSON.stringify({ error: `Profile with ID ${id} not found` }),
        { status: 404 }
      );
    }
    let sessions
    switch (profile.role) {
      case "PARENT" : sessions = await ProfileDAO.getSessionsByParentId(id); break
      case "PROFESSOR" : sessions = await ProfileDAO.getSessionsByProfId(id); break
      case "STUDENT" : sessions = await ProfileDAO.getSessionsByProfileId(id); break
    }
    return new Response(JSON.stringify(sessions), { status: 200 });
  } catch (err) {
    console.error("GET /profiles/[id]/sessions error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}