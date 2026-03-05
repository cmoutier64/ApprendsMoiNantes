import { LevelDAO } from "@/dao/LevelDao";


/**
 * @swagger
 * /api/levels:
 *   get:
 *     tags:
 *       - Levels
 *     summary: Lister toutes les niveaux
 *     description: Retourne tous les niveaux disponibles
 *     responses:
 *       200:
 *         description: Liste des niveaux
 *       500:
 *         description: Server error
 */

export async function GET(req) {
  try {
    const levels = await LevelDAO.getAllLevels();
    return new Response(JSON.stringify(levels), { status: 200 });
  } catch (err) {
    console.error("GET /levels", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}