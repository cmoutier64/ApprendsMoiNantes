import { ConversationDAO } from "@/dao/ConversationDao";

/**
 * @swagger
 * /api/conversations:
 *   get:
 *     tags: 
 *       - Messagerie
 *     summary: Lister toutes les conversations
 *     description: Retourne tous les utilisateurs
 *     responses:
 *       200:
 *         description: Liste des conversations
 *       500:
 *         description: Server error
 */
export async function GET() {
  try {
    const conversations = await ConversationDAO.getAllConvs();
    return new Response(JSON.stringify(conversations), { status: 200 });
  } catch (err) {
    console.error("GET /conversations error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { profId, parentId } = await req.json();
    if (!profId || !parentId) {
      return new Response(JSON.stringify({ error: "profId and parentId required" }), { status: 400 });
    }
    const conversation = await ConversationDAO.createConversation(profId, parentId);
    return new Response(JSON.stringify(conversation), { status: 201 });
  } catch (err) {
    console.error("POST /conversations error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}




