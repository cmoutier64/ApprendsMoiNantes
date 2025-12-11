import { SessionDAO } from '@/dao/SessionDao'

// GET /api/sessions/[id]
export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const sessions = await SessionDAO.getById(id);
        return new Response(JSON.stringify(sessions), { status: 200 });
    } catch(err) {
        console.error("GET /sessions/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// PUT /sessions/[id]
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const session = await SessionDAO.getById(id);
    if (!session) {
      return new Response(
        JSON.stringify({ error: `Session with ID ${id} not found` }), 
        { status: 404 }
      );
    }
    const updatedSession = await SessionDAO.modifySession({...session, ...body}, id);
    console.log(updatedSession);
    return new Response(JSON.stringify(updatedSession), { status: 200 });
  } catch (err) {
    console.error("PUT /sessions/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// DELETE /api/sessions/[id]
export async function DELETE(req, res) {
    try {
        const id = (await res.params).id;
        const session = await SessionDAO.deleteSession(id);
        return new Response(JSON.stringify(session), { status: 200 });
    } catch(err) {
        console.error("DELETE /sessions/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}