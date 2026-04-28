import { ReviewDAO } from "@/dao/ReviewDao";

/**
 * @swagger
 * /api/reviews/top:
 *   get:
 *     tags:
 *       - Reviews
 *     summary: Obtenir les meilleurs avis
 *     description: Retourne les 3 meilleurs avis de la plateforme
 *     responses:
 *       200:
 *         description: Top 3 des avis
 *       500:
 *         description: Server error
 */
export async function GET(req, res) {
  try {
    const reviews = await ReviewDAO.getTopReviews();
    return new Response(JSON.stringify(reviews), { status: 200 });
  } catch (err) {
    console.error("GET /api/reviews/top error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
