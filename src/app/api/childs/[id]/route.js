import { ChildDAO } from '@/dao/ChildDao';

/**
 * @swagger
 * /api/childs/{id}:
 *   get:
 *     tags:
 *       - Enfants
 *     summary: Récupérer un enfant
 *     description: Retourne un enfant à partir de son identifiant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de l’enfant
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Enfant trouvé
 *       404:
 *         description: Enfant non trouvé
 *       500:
 *         description: Server error
 */
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const child = await ChildDAO.getById(id);
    if (!child) {
      return new Response(
        JSON.stringify({ error: `Child with ID ${id} not found` }),
        { status: 404 }
      );
    }
    return new Response(JSON.stringify(child), { status: 200 });
  } catch (err) {
    console.error("GET /childs/[id]", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/childs/{id}:
 *   put:
 *     tags:
 *       - Enfants
 *     summary: Modifier un enfant
 *     description: Met à jour les informations d’un enfant existant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de l’enfant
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
 *               - parent_id
 *               - firstname
 *               - level
 *             properties:
 *               parent_id:
 *                 type: int
 *                 example: "1"
 *               firstname:
 *                 type: string
 *                 example: "Samuel"
 *               level:
 *                 type: string
 *                 example: "6e"
 *     responses:
 *       200:
 *         description: Enfant mis à jour
 *       404:
 *         description: Enfant non trouvé
 *       500:
 *         description: Server error
 */
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;

    const child = await ChildDAO.getById(id);
    if (!child) {
      return new Response(
        JSON.stringify({ error: `Child with ID ${id} not found` }),
        { status: 404 }
      );
    }

    const updatedChild = await ChildDAO.modifyChild(
      { ...child, ...body },
      id
    );

    return new Response(JSON.stringify(updatedChild), { status: 200 });
  } catch (err) {
    console.error("PUT /childs/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/childs/{id}:
 *   delete:
 *     tags:
 *       - Enfants
 *     summary: Supprimer un enfant
 *     description: Supprime un enfant à partir de son identifiant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID de l’enfant
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Enfant supprimé
 *       404:
 *         description: Enfant non trouvé
 *       500:
 *         description: Server error
 */
export async function DELETE(req, res) {
  try {
    const id = (await res.params).id;
    const child = await ChildDAO.getById(id);
    if (!child) {
      return new Response(
        JSON.stringify({ error: `Child with ID ${id} not found` }),
        { status: 404 }
      );
    }
    const deletedChild = await ChildDAO.deleteChild(id);
    return new Response(JSON.stringify(deletedChild), { status: 200 });
  } catch (err) {
    console.error("DELETE /childs/[id] error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
