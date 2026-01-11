import { ChildDAO } from "@/dao/ChildDao";

/**
 * @swagger
 * /api/users/{parent_id}/childs:
 *   get:
 *     tags:
 *       - Enfants
 *     summary: Lister les enfants d’un parent
 *     description: Retourne tous les enfants associés à un parent
 *     parameters:
 *       - name: parent_id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "4"
 *     responses:
 *       200:
 *         description: Liste des enfants
 *       500:
 *         description: Server error
 */
// GET /api/users/[parent_id]/childs
export async function GET(req, res) {
  try {
    const parent_id = (await res.params).id;
    const childs = await ChildDAO.getByParentId(parent_id);
    return new Response(JSON.stringify(childs), { status: 200 });
  } catch (err) {
    console.error("GET /users/[parent_id]/childs error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users/{parent_id}/childs:
 *   post:
 *     tags:
 *       - Enfants
 *     summary: Crée un enfant pour un parent
 *     parameters:
 *       - name: parent_id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID du parent
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstname
 *               - level
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: "Lucas"
 *               level:
 *                 type: string
 *                 enum: [PS, MS, GS, CP, CE1, CE2, CM1, CM2, 6e, 5e, 4e, 3e]
 *                 example: "CM1"
 *     responses:
 *       201:
 *         description: Enfant créé
 *       500:
 *         description: Erreur serveur
 */
// POST /api/users/[parent_id]/users
export async function POST(req, res) {
  try {
    const body = await req.json();
    const parent_id = (await res.params).id;
    const newUser = await ChildDAO.createChild(body, parent_id);
    return new Response(JSON.stringify(newUser), { status: 201 });
  } catch (err) {
    console.error("POST /users/[parent_id]/childs error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
