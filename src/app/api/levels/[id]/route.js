import { LevelDAO } from '@/dao/LevelDao';

/**
 * @swagger
 * /api/levels/{id}:
 *   get:
 *     tags:
 *       - Levels
 *     summary: Récupérer un niveau
 *     description: Retourne un niveau à partir de son identifiant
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
 *         description: Niveau trouvée
*       404:
 *         description: Niveau non trouvée
 *       500:
 *         description: Server error
 */

export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const level = await LevelDAO.getById(id);
        if (!level) {
          return new Response(
            JSON.stringify({ error: `Level with ID ${id} not found` }), 
            { status: 404 }
          );
        }
        return new Response(JSON.stringify(level), { status: 200 });
    } catch(err) {
        console.error("GET /levels/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}