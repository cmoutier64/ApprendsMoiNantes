import { ChildDAO } from '@/dao/ChildDao';

// GET /childs/[child_id]
export async function GET(req, res) {
    try {
        const child_id = (await res.params).id;
        const child = await ChildDAO.getById(child_id);
        return new Response(JSON.stringify(child), { status: 200 });
    } catch(err) {
        console.error("GET /childs/[child_id]", err.message);
        return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
    }
}

// PUT /childs/[child_id]
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const child_id = (await res.params).id;
    const child = await ChildDAO.getById(child_id);
    if (!child) {
      return new Response(
        JSON.stringify({ error: `Child with ID ${id} not found` }), 
        { status: 404 }
      );
    }
    const updatedChild = await ChildDAO.modifyChild({...child, ...body}, child_id);
    return new Response(JSON.stringify(updatedChild), { status: 200 });
  } catch (err) {
    console.error("PUT /childs/[child_id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// DELETE /api/childs/[child_id]
export async function DELETE(req, res) {
  try {
    const child_id = (await res.params).id;
    const deletedChild = await ChildDAO.deleteChild(child_id);
    return new Response(JSON.stringify(deletedChild), { status: 200 });
  } catch (err) {
    console.error("DELETE /childs/[child_id] error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}