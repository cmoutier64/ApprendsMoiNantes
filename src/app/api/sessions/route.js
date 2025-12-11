import { SessionDAO } from '@/dao/SessionDao'

// GET /api/sessions
export async function GET(req, res) {
    try {
        const sessions = await SessionDAO.getAllSessions();
        return new Response(JSON.stringify(sessions), { status: 200 });
    } catch(err) {
        console.error("GET /sessions", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}
