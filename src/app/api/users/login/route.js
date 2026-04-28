import { UserDAO } from "@/dao/UserDao";
import { cookies } from "next/headers";

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     tags:
 *       - Utilisateurs
 *     summary: Connexion d’un utilisateur
 *     description: Vérifie les identifiants d’un utilisateur et crée un token de session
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
// POST /api/users/login
export async function POST(req) {
  try {
    const loginUser = await req.json();

    // ✅ Appel au DAO pour vérifier login
    const user = await UserDAO.verifyLogin(loginUser.email, loginUser.password);
    if (!user)
      return new Response(
        JSON.stringify({ error: "Email ou mot de passe incorrect" }),
        { status: 401 }
      );

    // Inclure le statut du compte dans le token (issu de la base, pas du client)
    // Les comptes SUSPENDU peuvent se connecter mais seront redirigés vers /compte-suspendu
    const session = { ...loginUser, status: user.status };
    const token = Buffer.from(JSON.stringify(session)).toString("base64");
    
    const cookieStore = await cookies()
    cookieStore.set("authToken", token, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 1 jour
    });

    return new Response(JSON.stringify({ user }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
