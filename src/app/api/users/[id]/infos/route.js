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



