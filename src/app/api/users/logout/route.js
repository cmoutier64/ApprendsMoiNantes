
import { UserDAO } from "@/dao/UserDao";
import { cookies } from "next/headers";

// GET /api/users/login
export async function GET() {
  try {
    (await cookies()).delete("authToken")
    return new Response(JSON.stringify({}), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
