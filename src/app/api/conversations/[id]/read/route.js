import { ConversationDAO } from "@/dao/ConversationDao";

/**
 * @swagger
 * /api/conversations/{id}/read:
 *   put:
 *     tags:
 *       - Messagerie
 *     summary: Marquer les messages d'une conversation comme lus
 *     description: Marque tous les messages non lus d'une conversation comme lus pour un profil donné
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
 *               - profileId
 *             properties:
 *               profileId:
 *                 type: integer
 *                 example: 4
 *     responses:
 *       200:
 *         description: Messages marqués comme lus
 *       400:
 *         description: profileId manquant
 *       500:
 *         description: Erreur serveur
 */
// PUT /api/conversations/[id]/read
export async function PUT(req, res) {
  try {
    const id = (await res.params).id;
    const body = await req.json();
    const { profileId } = body;

    if (!profileId) {
      return new Response(JSON.stringify({ error: "Missing profileId" }), { status: 400 });
    }

    const messages = await ConversationDAO.markMessagesAsRead(id, profileId);
    return new Response(JSON.stringify(messages), { status: 200 });
  } catch (err) {
    console.error("PUT /conversations/[id]/read error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
