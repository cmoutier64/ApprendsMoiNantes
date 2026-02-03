import { UserDAO } from "@/dao/UserDao";

/**
 * @swagger
 * /api/users/{id}/infos:
 *   get:
 *     tags:
 *       - Utilisateurs
 *     summary: Récupérer les informations d’un utilisateur
 *     description: Retourne les informations détaillées d’un utilisateur à partir de son identifiant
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
 *         description: Informations trouvées
 *       404:
 *         description: Informations non trouvées
 *       500:
 *         description: Server error
 */
// GET /api/users/[id]/infos
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const infos = await UserDAO.getUserInfosById(id);
    if (!infos) {
      return new Response(
        JSON.stringify({ error: `Infos with user_id ${id} not found` }), 
        { status: 404 }
    );
    } 
    return new Response(JSON.stringify(infos), { status: 200 });
  } catch (err) {
    console.error("GET /users/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users/{id}/infos:
 *   put:
 *     tags:
 *       - Utilisateurs
 *     summary: Modifier les informations d’un utilisateur
 *     description: Met à jour les informations détaillées d’un utilisateur existant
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
 *               - city
 *               - address
 *               - code
 *               - tel
 *             properties:
 *               city:
 *                 type: string
 *                 example: "Montpellier"
 *               address:
 *                 type: string
 *                 example: "12 rue kebab"
 *               code:
 *                 type: string
 *                 example: "88100"
 *               tel:
 *                 type: string
 *                 example: "0768842643"
 *     responses:
 *       200:
 *         description: Informations mises à jour
 *       404:
 *         description: Informations non trouvées
 *       500:
 *         description: Server error
 */
// PUT /api/users/[id]/infos
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const infos = await UserDAO.getUserInfosById(id);
    if (!infos) {
      return new Response(
        JSON.stringify({ error: `Infos with user_id ${id} not found` }), 
        { status: 404 }
    )
  }
    const updatedUser = await UserDAO.updateInfos({...infos, ...body});
    return new Response(JSON.stringify(updatedUser), { status: 200 });
  } catch (err) {
    console.error("PUT /users/[id]/infos error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users/{id}/infos:
 *   post:
 *     tags:
 *       - Utilisateurs
 *     summary: Créer les informations d’un utilisateur
 *     description: Ajoute des informations détaillées pour un utilisateur existant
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
 *               - city
 *               - address
 *               - code
 *               - tel
 *             properties:
 *               city:
 *                 type: string
 *                 example: "Montpellier"
 *               address:
 *                 type: string
 *                 example: "12 rue kebab"
 *               code:
 *                 type: string
 *                 example: "88100"
 *               tel:
 *                 type: string
 *                 example: "0768842643"
 *     responses:
 *       201:
 *         description: Informations créées avec succès
 *       500:
 *         description: Server error
 */
// POST /api/users/[id]/infos
export async function POST(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const newUserInfos = await UserDAO.createUserInfos(body, id);
    return new Response(JSON.stringify(newUserInfos), { status: 200 });
  } catch (err) {
    console.error("POST /users/[id]/infos error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
