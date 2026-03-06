import { ProfileDAO } from "@/dao/ProfileDao";

/**
 * @swagger
 * /api/users/{id}/profiles:
 *   get:
 *     tags:
 *       - Profils
 *     summary: Lister les profils d’un utilisateur
 *     description: Retourne tous les profils associés à un utilisateur
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: "4"
 *     responses:
 *       200:
 *         description: Liste des profils
 *       500:
 *         description: Server error
 */
// GET /api/users/[id]/profiles
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const profiles = await ProfileDAO.getByOwnerId(id);
    return new Response(JSON.stringify(profiles), { status: 200 });
  } catch (err) {
    console.error("GET /users/[id]/profiles error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users/{id}/profiles:
 *   post:
 *     tags:
 *       - Profils
 *     summary: Crée un profil pour un utilisateur
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de l’utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstname
 *               - role
 *               - level
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: "Lucas"
 *               role:
 *                 type: string
 *                 enum: [STUDENT, PARENT, PROFESSOR, ADMIN]
 *                 example: "STUDENT"
 *               level:
 *                 type: string
 *                 enum: [PS, MS, GS, CP, CE1, CE2, CM1, CM2, 6e, 5e, 4e, 3e]
 *                 example: "CM1"
 *               description:
 *                 type: string
 *                 example: "Description du profil"
 *     responses:
 *       201:
 *         description: Profil créé
 *       500:
 *         description: Erreur serveur
 */
// POST /api/users/[id]/profiles
export async function POST(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const newProfile = await ProfileDAO.createProfile({ ...body, owner_id: id });
    return new Response(JSON.stringify(newProfile), { status: 201 });
  } catch (err) {
    console.error("POST /users/[id]/profiles error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}