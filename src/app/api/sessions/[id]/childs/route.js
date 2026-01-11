import { SessionDAO } from '@/dao/SessionDao';

/**
 * @swagger
 * /api/sessions/{id}/childs:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Lister les enfants d’une session
 *     description: Retourne tous les enfants inscrits à une session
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
 *         description: Liste des enfants
 *       500:
 *         description: Server error
 */
// GET /api/sessions/[id]/childs
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const childs = await SessionDAO.getChildsBySession(id);
    return new Response(JSON.stringify(childs), { status: 200 });
  } catch (err) {
    console.error("GET /sessions/[id]/childs", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/sessions/{id}/childs:
 *   post:
 *     tags:
 *       - Sessions
 *     summary: Inscrire un enfant à une session
 *     description: Ajoute un enfant à une session existante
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
 *               - child_id
 *               - notes
 *             properties:
 *               child_id:
 *                 type: int
 *                 example: "2"
 *               notes:
 *                 type: string
 *                 example: "oui"
 *     responses:
 *       201:
 *         description: Enfant inscrit avec succès
 *       500:
 *         description: Server error
 */
// POST /api/sessions/[id]/childs
export async function POST(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const newRegister = await SessionDAO.registerChildInSession(body, id);
    return new Response(JSON.stringify(newRegister), { status: 201 });
  } catch (err) {
    console.error("POST /sessions/[id]/childs error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
