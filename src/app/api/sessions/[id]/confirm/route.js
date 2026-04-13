import { SessionDAO } from "@/dao/SessionDao";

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
