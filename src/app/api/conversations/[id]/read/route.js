import { ConversationDAO } from "@/dao/ConversationDao";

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
