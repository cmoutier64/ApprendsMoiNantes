import { ConversationDAO } from "@/dao/ConversationDao";

/**
 * @swagger
 * /api/users/{id}/conversations:
 *   get:
 *     tags:
 *       - Messagerie
 *     summary: Récupérer les conversations d'un utilisateur
 *     description: Retourne les conversations à partir de l'ID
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
 *         description: Conversations trouvées
 *       404:
 *         description: Utilisateur non trouvé
 *       500:
 *         description: Server error
 */
// GET /api/users/[id]/conversations
export async function GET(req, res) {
  try {
    const userId = (await res.params).id;

    if (!userId) {
        return new Response(JSON.stringify({ error: "User ID missing" }), { status: 404 });
    }

    const conversations = await ConversationDAO.getByUserId(userId);
    
    return new Response(JSON.stringify(conversations), { status: 200 });

  } catch (err) {
    console.log("test")
    console.error("GET /users/[id]/conversations error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}