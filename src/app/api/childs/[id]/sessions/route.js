import { ChildDAO } from '@/dao/ChildDao'

// GET /api/childs/[child_id]/sessions
export async function GET(req, res) {
    try {
        const child_id = (await res.params).id;
        const sessions = await ChildDAO.getSessionsById(child_id);
        return new Response(JSON.stringify(sessions), { status: 200 });
    } catch(err) {
        console.error("GET /childs/[child_id]/sessions", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}