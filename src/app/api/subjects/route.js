import { SubjectDAO } from '@/dao/SubjectDao';

/**
 * @swagger
 * /api/subjects:
 *   get:
 *     tags:
 *       - Subjects
 *     summary: Lister toutes les matières
 *     description: Retourne toutes les matières disponibles
 *     responses:
 *       200:
 *         description: Liste des matières
 *       500:
 *         description: Server error
 */
// GET /api/subjects
export async function GET(req) {
  try {
    const subjects = await SubjectDAO.getAllSubjects();
    return new Response(JSON.stringify(subjects), { status: 200 });
  } catch (err) {
    console.error("GET /subjects", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/subjects:
 *   post:
 *     tags:
 *       - Subjects
 *     summary: Créer une nouvelle matière
 *     description: Ajoute une matière à la base de données
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Geographie"
 *     responses:
 *       201:
 *         description: Matière créée avec succès
 *       500:
 *         description: Server error
 */
// POST /api/subjects
export async function POST(req) {
  try {
    const body = await req.json();
    const newSubject = await SubjectDAO.createSubject(body);
    return new Response(JSON.stringify(newSubject), { status: 201 });
  } catch (err) {
    console.error("POST /subjects error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
