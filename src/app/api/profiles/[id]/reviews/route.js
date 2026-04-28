import { ReviewDAO } from "@/dao/ReviewDao";

/**
 * @swagger
 * /api/profiles/{id}/reviews:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: Lister les avis d’un professeur
 *     description: Retourne tous les avis associés à un profil (professeur)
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
 *         description: Liste des avis
 *       500:
 *         description: Server error
 */
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const reviews = await ReviewDAO.getReviewsByProfId(id);
    return new Response(JSON.stringify(reviews), { status: 200 });
  } catch (err) {
    console.error("GET /profiles/[id]/reviews error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/profiles/{id}/reviews:
 *   post:
 *     tags:
 *       - Reviews
 *     summary: Ajouter un avis pour un professeur
 *     description: Crée un avis lié à un professeur et un parent
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               parent_id:
 *                 type: integer
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               rate:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Avis créé
 *       409:
 *         description: L'avis existe déjà
 *       500:
 *         description: Erreur serveur
 */
export async function POST(req, res) {
  try {
    const id = (await res.params).id;
    const body = await req.json();
    const { parent_id, title, description, rate } = body;

    if (!parent_id || rate === undefined) {
      return new Response(JSON.stringify({ error: "Missing parent_id or rate" }), { status: 400 });
    }

    const newReview = await ReviewDAO.createReview(id, parent_id, title, description, rate);
    return new Response(JSON.stringify(newReview), { status: 201 });
  } catch (err) {
    console.error("POST /profiles/[id]/reviews error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
