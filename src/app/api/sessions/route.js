import { SessionDAO } from '@/dao/SessionDao';

/**
 * @swagger
 * /api/sessions:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Lister toutes les sessions
 *     description: Retourne toutes les sessions
 *     responses:
 *       200:
 *         description: Liste des sessions
 *       500:
 *         description: Server error
 */
// GET /api/sessions
export async function GET(req, res) {
  try {
    const sessions = await SessionDAO.getAllSessions();
    return new Response(JSON.stringify(sessions), { status: 200 });
  } catch (err) {
    console.error("GET /sessions", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
