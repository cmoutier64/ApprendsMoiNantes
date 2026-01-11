import { SubjectDAO } from '@/dao/SubjectDao'

/**
 * @swagger
 * /api/subjects/{id}:
 *   get:
 *     tags:
 *       - Subjects
 *     summary: Récupérer une matière
 *     description: Retourne une matière à partir de son identifiant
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
 *         description: Matière trouvée
*       404:
 *         description: Matière non trouvée
 *       500:
 *         description: Server error
 */
// GET /api/subjects/[id]
export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const subject = await SubjectDAO.getById(id);
        if (!subject) {
          return new Response(
            JSON.stringify({ error: `Subject with ID ${id} not found` }), 
            { status: 404 }
          );
        }
        return new Response(JSON.stringify(subject), { status: 200 });
    } catch(err) {
        console.error("GET /subjects/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

/**
 * @swagger
 * /api/subjects/{id}:
 *   put:
 *     tags:
 *       - Subjects
 *     summary: Modifier une matière
 *     description: Met à jour une matière existante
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
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Geographie"
 *     responses:
 *       200:
 *         description: Matière mise à jour
 *       404:
 *         description: Matière non trouvée
 *       500:
 *         description: Server error
 */
// PUT /api/subjects/[id]
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const subject = await SubjectDAO.getById(id);
    if (!subject) {
      return new Response(
        JSON.stringify({ error: `Subject with ID ${id} not found` }), 
        { status: 404 }
      );
    }
    const updatedSubject = await SubjectDAO.modifySubject({...session, ...body}, id);
    console.log(updatedSubject);
    return new Response(JSON.stringify(updatedSubject), { status: 200 });
  } catch (err) {
    console.error("PUT /subjects/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/subjects/{id}:
 *   delete:
 *     tags:
 *       - Subjects
 *     summary: Supprimer une matière
 *     description: Supprime une matière à partir de son identifiant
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
 *         description: Matière supprimée
 *       500:
 *         description: Server error
 */
// DELETE /api/subjects/[id]
export async function DELETE(req, res) {
    try {
        const id = (await res.params).id;
        const subject = await SubjectDAO.deleteSubject(id);
        return new Response(JSON.stringify(subject), { status: 200 });
    } catch(err) {
        console.error("DELETE /subjects/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}
