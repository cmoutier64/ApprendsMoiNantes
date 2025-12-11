import { SessionDAO } from '@/dao/SessionDao'

// GET /api/sessions/[id]/childs
export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const childs = await SessionDAO.getChildsBySession(id);
        return new Response(JSON.stringify(childs), { status: 200 });
    } catch(err) {
        console.error("GET /sessions/[id]/childs", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// POST /api/sessions/[id]/childs
export async function POST(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const newRegister = await SessionDAO.registerChildInSession(body, id);
    return new Response(JSON.stringify(newRegister), { status: 201 });
  } catch (err) {
    console.error("POST /sessions/[id]/childs error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}