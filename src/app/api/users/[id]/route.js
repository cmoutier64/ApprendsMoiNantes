import { UserDAO } from "@/dao/UserDao";



// GET /api/users/[id]
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const user = await UserDAO.getUserById(id);

    if (!user) {
      return new Response(
        JSON.stringify({ error: `User with ID ${id} not found` }), 
        { status: 404 }
      );
    }

    return new Response(JSON.stringify(user), { status: 200 });
  } catch (err) {
    console.error("GET /users/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// PUT /api/users/[id]
export async function PUT(req, res) {
  try {
    const body = await req.json();
    const id = (await res.params).id;
    const user = await UserDAO.getUserById(id);
    console.log("blup")
    if (!user) {
      return new Response(
        JSON.stringify({ error: `User with ID ${id} not found` }), 
        { status: 404 }
      );
    }
    const updatedUser = await UserDAO.updateUser({...user, ...body});
    return new Response(JSON.stringify(updatedUser), { status: 201 });
  } catch (err) {
    console.error("PUT /users/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// DELETE /api/users/[id]
export async function DELETE(req, res) {
  try {
    const id = (await res.params).id;
    const deletedUser = await UserDAO.deleteUser(id);
    return new Response(JSON.stringify(deletedUser), { status: 200 });
  } catch (err) {
    console.error("DELETE /users/[id] error:", err);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}


