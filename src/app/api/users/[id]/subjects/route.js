import { SubjectDAO } from "@/dao/SubjectDao";

// GET /users/[prof_id]/subjects
export async function GET(req,res) {
    try {
      const prof_id = (await res.params).id;
      const subjects = await SubjectDAO.getByProfId(prof_id);
      return new Response(JSON.stringify(subjects), { status: 200 })
    } catch (err) {
      console.error("GET /users/[prof_id]/subjects error:", err.message)
      return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// POST /users/[prof_id]/subjects
export async function POST(req,res) {
    try {
      const body = await req.json();
      const prof_id = (await res.params).id;
      const newLink = await SubjectDAO.createLink(body, prof_id);
      return new Response(JSON.stringify(newLink), { status: 201 })
    } catch (err) {
      console.error("POST /users/[prof_id]/subjects error:", err.message)
      return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}