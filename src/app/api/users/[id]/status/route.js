import { UserDAO } from "@/dao/UserDao";

const VALID_STATUSES = ['ACTIF', 'SUSPENDU', 'EN_ATTENTE'];

/**
 * @swagger
 * /api/users/{id}/status:
 *   patch:
 *     tags:
 *       - Utilisateurs
 *     summary: Modifier le statut de compte d'un utilisateur (admin)
 *     description: >
 *       Permet à un administrateur de changer le statut de compte d'un utilisateur.
 *       Statuts disponibles : ACTIF, SUSPENDU, EN_ATTENTE.
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [ACTIF, SUSPENDU, EN_ATTENTE]
 *                 example: "SUSPENDU"
 *     responses:
 *       200:
 *         description: Statut mis à jour
 *       400:
 *         description: Statut invalide
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Erreur serveur
 */
export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const { status } = await req.json();

    if (!VALID_STATUSES.includes(status)) {
      return new Response(
        JSON.stringify({ error: `Statut invalide. Valeurs acceptées : ${VALID_STATUSES.join(', ')}` }),
        { status: 400 }
      );
    }

    const user = await UserDAO.getUserById(id);
    if (!user) {
      return new Response(
        JSON.stringify({ error: `Utilisateur ${id} introuvable` }),
        { status: 404 }
      );
    }

    const updated = await UserDAO.updateStatus(id, status);
    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (err) {
    console.error("PATCH /users/[id]/status error:", err.message);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
