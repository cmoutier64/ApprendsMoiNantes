import { SubjectDAO } from "@/dao/SubjectDao";

/**
 * @swagger
 * /api/profiles/{id}/subjects:
 *   get:
 *     tags:
 *       - Subjects
 *     summary: Lister les matières d’un professeur
 *     description: Retourne toutes les matières associées à un profil (professeur)
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "3"
 *     responses:
 *       200:
 *         description: Liste des matières
 *       500:
 *         description: Server error
 */
// GET /profiles/[id]/subjects
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const subjects = await SubjectDAO.getByProfId(id);
    return new Response(JSON.stringify(subjects), { status: 200 });
  } catch (err) {
    console.error("GET /profiles/[id]/subjects error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/profiles/{id}/subjects:
 *   post:
 *     tags:
 *       - Subjects
 *     summary: Associer une matière à un professeur
 *     description: Crée un lien entre une matière et un profil (professeur) existant
 *     parameters:
 *       - name: id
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
 *             required:
 *               - subject_id
 *               - level_id
 *             properties:
 *               subject_id:
 *                 type: int
 *                 example: "2"
 *               level_id:
 *                 type: int
 *                 example: "0"
 *     responses:
 *       201:
 *         description: Lien créé avec succès
 *       500:
 *         description: Server error
 */
// POST /profiles/[id]/subjects
export async function POST(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const newLink = await SubjectDAO.createLink(body, id);
    return new Response(JSON.stringify(newLink), { status: 201 });
  } catch (err) {
    console.error("POST /profiles/[id]/subjects error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}