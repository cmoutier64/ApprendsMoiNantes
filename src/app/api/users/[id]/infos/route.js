import { UserDAO } from "@/dao/UserDao";



// GET /api/users/[id]/infos
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const infos = await UserDAO.getUserInfosById(id);
    if (!infos) {
      return new Response(
        JSON.stringify({ error: `Infos with user_id ${id} not found` }), 
        { status: 404 }
    );
    } 
    return new Response(JSON.stringify(infos), { status: 200 });
  } catch (err) {
    console.error("GET /users/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// PUT /api/users/[id]/infos
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const infos = await UserDAO.getUserInfosById(id);
    if (!infos) {
      return new Response(
        JSON.stringify({ error: `Infos with user_id ${id} not found` }), 
        { status: 404 }
    )
  }
    const updatedUser = await UserDAO.updateInfos({...infos, ...body});
    return new Response(JSON.stringify(updatedUser), { status: 200 });
  } catch (err) {
    console.error("PUT /users/[id]/infos error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// POST /api/users/[id]/infos
export async function POST(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const newUserInfos = await UserDAO.createUserInfos(body, id);
    return new Response(JSON.stringify(newUserInfos), { status: 201 });
  } catch (err) {
    console.error("POST /users/[id]/infos error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}