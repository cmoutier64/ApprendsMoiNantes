import { SessionDAO } from "@/dao/SessionDao";

// GET /users/[prof_id]/sessions
export async function GET(req,res) {
    try {
      const prof_id = (await res.params).id;
      const sessions = await SessionDAO.getByProfId(prof_id);
      return new Response(JSON.stringify(sessions), { status: 200 })
    } catch (err) {
      console.error("GET /users/[prof_id]/sessions error:", err.message)
      return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// POST /users/[prof_id]/subjects
export async function POST(req,res) {
    try {
      const body = await req.json();
      const prof_id = (await res.params).id;
      const newSession = await SessionDAO.createSessionByProfId(body, prof_id);
      return new Response(JSON.stringify(newSession), { status: 201 })
    } catch (err) {
      console.error("POST /users/[prof_id]/sessions error:", err.message)
      return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}