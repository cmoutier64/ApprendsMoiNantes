import { SubjectDAO } from "@/dao/SubjectDao";

/**
 * @swagger
 * /api/subjects/{id}/professors:
 *   get:
 *     tags:
 *       - Subjects
 *     summary: Lister les professeurs d’une matière
 *     description: Retourne tous les professeurs associés à une matière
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
 *         description: Liste des professeurs
 *       500:
 *         description: Server error
 */
// GET /api/subjects/[id]/professors
export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const professors = await SubjectDAO.getProfessorsBySubject(id);
        return new Response(JSON.stringify(professors), { status: 200 });
    } catch(err) {
        console.error("GET /subjects/[id]/professors", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}
