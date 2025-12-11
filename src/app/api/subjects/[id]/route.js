import { SubjectDAO } from '@/dao/SubjectDao'

// GET /api/subjects/[id]
export async function GET(req, res) {
    try {
        const id = (await res.params).id;
        const subjects = await SubjectDAO.getById(id);
        return new Response(JSON.stringify(subjects), { status: 200 });
    } catch(err) {
        console.error("GET /subjects/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// PUT /subjects/[id]
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const session = await SubjectDAO.getById(id);
    if (!session) {
      return new Response(
        JSON.stringify({ error: `Subject with ID ${id} not found` }), 
        { status: 404 }
      );
    }
    const updatedSubject = await SubjectDAO.modifySubject({...session, ...body}, id);
    console.log(updatedSubject);
    return new Response(JSON.stringify(updatedSubject), { status: 200 });
  } catch (err) {
    console.error("PUT /subjects/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// DELETE /api/subjects/[id]
export async function DELETE(req, res) {
    try {
        const id = (await res.params).id;
        const subject = await SubjectDAO.deleteSubject(id);
        return new Response(JSON.stringify(subject), { status: 200 });
    } catch(err) {
        console.error("DELETE /subjects/[id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}