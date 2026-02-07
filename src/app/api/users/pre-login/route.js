import { ProfileDAO } from "@/dao/ProfileDao";
import { UserDAO } from "@/dao/UserDao";
import { cookies } from "next/headers";

/**
 * @swagger
 * /api/users/pre-login:
 *   post:
 *     tags:
 *       - Utilisateurs
 *     summary: Vérfie utilisateur
 *     description: Vérifie les identifiants d’un utilisateur et renvoi les profils
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: "test@example.com"
 *               password:
 *                 type: string
 *                 example: "monPassword123"
 *     responses:
 *       200:
 *         description: Connexion réussie, token créé et cookie défini
 *       401:
 *         description: Email ou mot de passe incorrect
 *       500:
 *         description: Erreur serveur
 */
// POST /api/users/pre-login
export async function POST(req) {
  try {
    const {email, password} = await req.json();

    const user = await UserDAO.verifyLogin(email, password);
    if (!user)
      return new Response(
        JSON.stringify({ error: "Email ou mot de passe incorrect" }),
        { status: 401 }
      );

    
    const profiles = await ProfileDAO.getByOwnerId(user.id);
    

    return new Response(JSON.stringify( profiles ), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
