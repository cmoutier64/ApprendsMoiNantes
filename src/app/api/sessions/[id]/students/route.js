import { SessionDAO } from '@/dao/SessionDao';

/**
 * @swagger
 * /api/sessions/{id}/students:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Lister les profils/étudiants d’une session
 *     description: Retourne tous les profils inscrits à une session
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
 *         description: Liste des profils
 *       500:
 *         description: Server error
 */
// GET /api/sessions/[id]/students
export async function GET(req, res) {
  try {
    const session_id = (await res.params).id;
    const students = await SessionDAO.getProfilesBySession(session_id);
    return new Response(JSON.stringify(students), { status: 200 });
  } catch (err) {
    console.error("GET /sessions/[id]/students error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/sessions/{id}/students:
 *   post:
 *     tags:
 *       - Sessions
 *     summary: Inscrire un profil/étudiant à une session
 *     description: Ajoute un profil existant à une session
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "1"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - profile_id
 *             properties:
 *               profile_id:
 *                 type: int
 *                 example: "2"
 *     responses:
 *       201:
 *         description: Profil inscrit avec succès
 *       500:
 *         description: Server error
 */
// POST /api/sessions/[id]/students
export async function POST(req, res) {
  try {
    const body = await req.json();
    const session_id = (await res.params).id;
    const newRegister = await SessionDAO.registerProfileInSession(body, session_id);
    return new Response(JSON.stringify(newRegister), { status: 201 });
  } catch (err) {
    console.error("POST /sessions/[id]/students error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}