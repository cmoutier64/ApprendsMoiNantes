import { SessionDAO } from "@/dao/SessionDao";

/**
 * @swagger
 * /api/users/{prof_id}/sessions:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Lister les sessions d’un professeur
 *     description: Retourne toutes les sessions associées à un professeur
 *     parameters:
 *       - name: prof_id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "3"
 *     responses:
 *       200:
 *         description: Liste des sessions
 *       500:
 *         description: Server error
 */
// GET /users/[prof_id]/sessions
export async function GET(req,res) {
    try {
      const prof_id = (await res.params).id;
      const sessions = await SessionDAO.getByProfId(prof_id);
      return new Response(JSON.stringify(sessions), { status: 200 })
    } catch (err) {
      console.error("GET /users/[prof_id]/sessions error:", err.message)
      return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

/**
 * @swagger
 * /api/users/{prof_id}/subjects:
 *   post:
 *     tags:
 *       - Sessions
 *     summary: Créer une session pour un professeur
 *     description: Ajoute une session associée à un professeur existant
 *     parameters:
 *       - name: prof_id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "3"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Session créée avec succès
 *       500:
 *         description: Server error
 */
// POST /users/[prof_id]/subjects
export async function POST(req,res) {
    try {
      const body = await req.json();
      const prof_id = (await res.params).id;
      const newSession = await SessionDAO.createSessionByProfId(body, prof_id);
      return new Response(JSON.stringify(newSession), { status: 201 })
    } catch (err) {
      console.error("POST /users/[prof_id]/sessions error:", err.message)
      return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}
