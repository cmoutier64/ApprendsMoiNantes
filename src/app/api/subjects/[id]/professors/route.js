import { SubjectDAO } from "@/dao/SubjectDao";

// GET /api/subjects/[id]/professors
export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const professors = await SubjectDAO.getProfessorsBySubject(id);
        return new Response(JSON.stringify(professors), { status: 200 });
    } catch(err) {
        console.error("GET /subjects/[id]/professors", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}