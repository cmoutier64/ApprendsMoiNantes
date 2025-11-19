import { UserDAO } from "@/dao/UserDao";


// GET /api/users
export async function GET() {
  try {
    const users = await UserDAO.getAllUsers();
    return new Response(JSON.stringify(users), { status: 200 });
  } catch (err) {
    console.error("GET /users error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// POST /api/users
export async function POST(req) {
  try {
    const body = await req.json();
    const newUser = await UserDAO.createUser(body);
    return new Response(JSON.stringify(newUser), { status: 201 });
  } catch (err) {
    console.error("POST /users error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
