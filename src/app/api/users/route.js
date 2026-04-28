import { ProfileDAO } from "@/dao/ProfileDao";
import { UserDAO } from "@/dao/UserDao";


/**
 * @swagger
 * /api/users:
 *   get:
 *     tags: 
 *       - Utilisateurs
 *     summary: Lister tous les utilisateurs
 *     description: Retourne tous les utilisateurs
 *     responses:
 *       200:
 *         description: Liste utilisateurs
 *       500:
 *         description: Server error
 */
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const withProfiles = searchParams.get("withProfiles") === "true";

    const users = withProfiles
      ? await UserDAO.getAllUsersWithProfiles()
      : await UserDAO.getAllUsers();

    return new Response(JSON.stringify(users), { status: 200 });
  } catch (err) {
    console.error("GET /users error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/users:
 *   post:
 *     tags:
 *       - Utilisateurs
 *     summary: Crée un nouvel utilisateur
 *     description: Crée un utilisateur dans la base de données à partir des informations envoyées dans le corps de la requête.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - firstname
 *               - lastname
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *                 example: "test@example.com"
 *               password:
 *                 type: string
 *                 example: "monPassword123"
 *               firstname:
 *                 type: string
 *                 example: "Jean"
 *               lastname:
 *                 type: string
 *                 example: "Dupont"
 *               role:
 *                 type: string
 *                 example: "PROFESSOR"
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 *       500:
 *         description: Erreur serveur
 */
export async function POST(req) {
  try {
    const body = await req.json();
    const newUser = await UserDAO.createUser(body);

    const newProfile = await ProfileDAO.createProfile({
      owner_id: newUser.id,
      firstname: body.firstname,
      role: body.role,        
      level: null
    });
    return new Response(JSON.stringify({ newUser, newProfile }), { status: 201 });
  } catch (err) {
    console.error("POST /users error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
