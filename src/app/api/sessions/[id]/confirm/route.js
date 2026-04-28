import { SessionDAO } from "@/dao/SessionDao";

/**
 * @swagger
 * /api/sessions/{id}/confirm:
 *   patch:
 *     tags:
 *       - Sessions
 *     summary: Confirmer une session (Professeur ou Parent)
 *     description: Permet au Professeur ou au Parent de confirmer que la session s'est bien déroulée. Quand les deux ont confirmé, la session passe au statut TERMINEE.
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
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
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [PROFESSOR, PARENT]
 *                 example: "PARENT"
 *     responses:
 *       200:
 *         description: Session mise à jour
 *       400:
 *         description: Rôle invalide
 *       500:
 *         description: Erreur serveur
 */
// PATCH /api/sessions/[id]/confirm
// Body: { role: 'PROFESSOR' | 'PARENT' }
export async function PATCH(req, res) {
  try {
    const session_id = (await res.params).id;
    const body = await req.json();
    const { role } = body;

    if (!role || !['PROFESSOR', 'PARENT'].includes(role)) {
      return new Response(JSON.stringify({ error: "role doit être PROFESSOR ou PARENT" }), { status: 400 });
    }

    const updated = await SessionDAO.confirm(session_id, role);
    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (err) {
    console.error("PATCH /sessions/[id]/confirm error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
