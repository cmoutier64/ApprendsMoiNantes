import { UserDAO } from "@/dao/UserDao";
import { cookies } from "next/headers";

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     tags:
 *       - Utilisateurs
 *     summary: Récupérer un utilisateur
 *     description: Retourne un utilisateur à partir de son identifiant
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
 *         description: Utilisateur trouvé
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Server error
 */
// GET /api/users/[id]
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const user = await UserDAO.getUserById(id);

    if (!user) {
      return new Response(
        JSON.stringify({ error: `User with ID ${id} not found` }), 
        { status: 404 }
      );
    }

    return new Response(JSON.stringify(user), { status: 200 });
  } catch (err) {
    console.error("GET /users/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     tags:
 *       - Utilisateurs
 *     summary: Modifier un utilisateur
 *     description: Met à jour un utilisateur existant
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
 *               - firstname
 *               - lastname
 *               - email
 *               - password
 *               - role
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: "Jean"
 *               lastname:
 *                 type: string
 *                 example: "Michel"
 *               email:
 *                 type: string
 *                 example: "oui@example.com"
 *               password:
 *                 type: string
 *                 example: "123"
 *               role:
 *                 type: string
 *                 example: "PROFESSEUR"
 *     responses:
 *       201:
 *         description: Utilisateur mis à jour
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Server error
 */
// PUT /api/users/[id]
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const user = await UserDAO.getUserById(id);

    if (!user) {
      return new Response(
        JSON.stringify({ error: `User with ID ${id} not found` }), 
        { status: 404 }
      );
    }
    const newUser = {...user, ...body}
    const updatedUser = await UserDAO.updateUser(newUser);

    const newToken = Buffer
      .from(JSON.stringify(newUser))
      .toString("base64");
    
    const cookieStore = await cookies();
    cookieStore.set("authToken", newToken, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
      maxAge: 60 * 60 * 24,
    });

    return new Response(JSON.stringify(updatedUser), { status: 201 });
  } catch (err) {
    console.error("PUT /users/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     tags:
 *       - Utilisateurs
 *     summary: Supprimer un utilisateur
 *     description: Supprime un utilisateur à partir de son identifiant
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
 *         description: Utilisateur supprimé
 *       500:
 *         description: Server error
 */
// DELETE /api/users/[id]
export async function DELETE(req, res) {
  try {
    const id = (await res.params).id;
    const deletedUser = await UserDAO.deleteUser(id);
    return new Response(JSON.stringify(deletedUser), { status: 200 });
  } catch (err) {
    console.error("DELETE /users/[id] error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
