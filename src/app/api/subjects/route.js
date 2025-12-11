import { SubjectDAO } from '@/dao/SubjectDao'

// GET /api/subjects
export async function GET(req, res) {
    try {
        const subjects = await SubjectDAO.getAllSubjects();
        return new Response(JSON.stringify(subjects), { status: 200 });
    } catch(err) {
        console.error("GET /subjects", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// POST /api/subjects
export async function POST(req) {
  try {
    const body = await req.json();
    const newSubject = await SubjectDAO.createSubject(body);
    return new Response(JSON.stringify(newSubject), { status: 201 });
  } catch (err) {
    console.error("POST /subjects error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}