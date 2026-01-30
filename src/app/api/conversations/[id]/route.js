import { ConversationDAO } from "@/dao/ConversationDao";

/**
 * @swagger
 * /api/conversations/{id}:
 *   delete:
 *     tags:
 *       - Messagerie
 *     summary: Supprimer une conversation
 *     description: Supprime une conversation à partir de son identifiant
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
 *         description: Conversation supprimée
 *       500:
 *         description: Server error
 */
// DELETE /api/conversations/[id]
export async function DELETE(req, res) {
  try {
    const id = (await res.params).id;
    const deletedConversation = await ConversationDAO.deleteConv(id);
    return new Response(JSON.stringify(deletedConversation), { status: 200 });
  } catch (err) {
    console.error("DELETE /conversations/[id] error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}