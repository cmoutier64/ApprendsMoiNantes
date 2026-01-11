import { ChildDAO } from '@/dao/ChildDao';

/**
 * @swagger
 * /api/childs/{id}/sessions:
 *   get:
 *     tags:
 *       - Enfants
 *     summary: Récupérer les sessions d’un enfant
 *     description: Retourne toutes les sessions associées à un enfant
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
 *         description: Enfant non trouvé
 *       500:
 *         description: Server error
 */
// GET /api/childs/[id]/sessions
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const child = await ChildDAO.getById(id);
    if (!child) {
      return new Response(
        JSON.stringify({ error: `Child with ID ${id} not found` }),
        { status: 404 }
      );
    }
    const sessions = await ChildDAO.getSessionsById(id);
    return new Response(JSON.stringify(sessions), { status: 200 });
  } catch (err) {
    console.error("GET /childs/[id]/sessions", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
