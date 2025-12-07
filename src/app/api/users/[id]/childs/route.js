import { ChildDAO } from "@/dao/ChildDao";


// GET /api/users/[parent_id]/users
export async function GET(req, res) {
  try {
    const parent_id = (await res.params).id;
    const childs = await ChildDAO.getByParentId(parent_id);
    return new Response(JSON.stringify(childs), { status: 200 });
  } catch (err) {
    console.error("GET /users/[parent_id]/childs error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
} 

// POST /api/users/[parent_id]/users
export async function POST(req, res) {
  try {
    const body = await req.json();
    const parent_id = (await res.params).id;
    const newUser = await ChildDAO.createChild(body, parent_id);
    return new Response(JSON.stringify(newUser), { status: 201 });
  } catch (err) {
    console.error("POST /users/[parent_id]/childs error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
