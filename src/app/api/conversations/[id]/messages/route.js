import { ConversationDAO } from "@/dao/ConversationDao";

/**
 * @swagger
 * /api/conversations/{id}/messages:
 *   get:
 *     tags:
 *       - Messagerie
 *     summary: Retourne tous les messages d'une conversation
 *     description: Retourne tous les messages d'une conversation grace a son ID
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
 *         description: Messages trouvés
 *       500:
 *         description: Server error
 */
// GET /api/conversations/[id]/messages
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const messages = await ConversationDAO.getMessagesById(id);
    return new Response(JSON.stringify(messages), { status: 200 });
  } catch (err) {
    console.error("GET /conversations/[id]/messages error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// POST /api/conversations/[id]/messages
export async function POST(req, res) {
  try {
    const id = (await res.params).id;
    const body = await req.json();
    const { senderId, content } = body;

    if (!senderId || !content) {
      return new Response(JSON.stringify({ error: "Missing fields" }), { status: 400 });
    }

    const newMessage = await ConversationDAO.createMessage(id, senderId, content);
    return new Response(JSON.stringify(newMessage), { status: 201 });
  } catch (err) {
    console.error("POST /conversations/[id]/messages error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}