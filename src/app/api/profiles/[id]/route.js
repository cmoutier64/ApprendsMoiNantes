import { ProfileDAO } from '@/dao/ProfileDao';

/**
 * @swagger
 * /api/profiles/{id}:
 *   get:
 *     tags:
 *       - Profils
 *     summary: Récupérer un profil
 *     description: Retourne un profil à partir de son identifiant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID du profil
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Profil trouvé
 *       404:
 *         description: Profil non trouvé
 *       500:
 *         description: Server error
 */
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const profile = await ProfileDAO.getById(id);
    if (!profile) {
      return new Response(
        JSON.stringify({ error: `Profile with ID ${id} not found` }),
        { status: 404 }
      );
    }
    return new Response(JSON.stringify(profile), { status: 200 });
  } catch (err) {
    console.error("GET /profiles/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/profiles/{id}:
 *   put:
 *     tags:
 *       - Profils
 *     summary: Modifier un profil
 *     description: Met à jour les informations d’un profil existant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID du profil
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
 *               - owner_id
 *               - firstname
 *               - level
 *             properties:
 *               owner_id:
 *                 type: int
 *                 example: "1"
 *               firstname:
 *                 type: string
 *                 example: "Samuel"
 *               level:
 *                 type: string
 *                 example: "6e"
 *               description:
 *                 type: string
 *                 example: "Description du profil"
 *     responses:
 *       200:
 *         description: Profil mis à jour
 *       404:
 *         description: Profil non trouvé
 *       500:
 *         description: Server error
 */
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;

    const profile = await ProfileDAO.getById(id);
    if (!profile) {
      return new Response(
        JSON.stringify({ error: `Profile with ID ${id} not found` }),
        { status: 404 }
      );
    }

    const updatedProfile = await ProfileDAO.modifyProfile(
      { ...profile, ...body },
      id
    );

    return new Response(JSON.stringify(updatedProfile), { status: 200 });
  } catch (err) {
    console.error("PUT /profiles/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/profiles/{id}:
 *   delete:
 *     tags:
 *       - Profils
 *     summary: Supprimer un profil
 *     description: Supprime un profil à partir de son identifiant
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID du profil
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Profil supprimé
 *       404:
 *         description: Profil non trouvé
 *       500:
 *         description: Server error
 */
export async function DELETE(req, res) {
  try {
    const id = (await res.params).id;
    const profile = await ProfileDAO.getById(id);
    if (!profile) {
      return new Response(
        JSON.stringify({ error: `Profile with ID ${id} not found` }),
        { status: 404 }
      );
    }
    const deletedProfile = await ProfileDAO.deleteProfile(id);
    return new Response(JSON.stringify(deletedProfile), { status: 200 });
  } catch (err) {
    console.error("DELETE /profiles/[id] error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}