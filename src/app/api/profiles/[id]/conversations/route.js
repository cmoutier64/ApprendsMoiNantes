import { ConversationDAO } from "@/dao/ConversationDao";

/**
 * @swagger
 * /api/profiles/{id}/conversations:
 *   get:
 *     tags:
 *       - Messagerie
 *     summary: Récupérer les conversations d'un profil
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
 *         description: Profil non trouvé
 *       500:
 *         description: Server error
 */
// GET /api/profiles/[id]/conversations
export async function GET(req, res) {
  try {
    const profileId = (await res.params).id;

    if (!profileId) {
        return new Response(JSON.stringify({ error: "profile ID missing" }), { status: 404 });
    }

    const conversations = await ConversationDAO.getByProfileId(profileId);
    console.log(conversations)
    
    return new Response(JSON.stringify(conversations), { status: 200 });

  } catch (err) {
    console.error("GET /profiles/[id]/conversations error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}