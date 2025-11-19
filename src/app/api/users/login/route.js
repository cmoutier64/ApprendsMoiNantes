
import { UserDAO } from "@/dao/UserDao";
import { cookies } from "next/headers";

// GET /api/users/login
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get("authToken")?.value;

  if (!token) return new Response(JSON.stringify({ auth: false }), { status: 200 });

  try {
    const decoded = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    return new Response(JSON.stringify({ auth: true, user: decoded }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ auth: false }), { status: 200 });
  }
}

// POST /api/users/login
export async function POST(req) {
  try {
    const { email, password } = await req.json();

    // ✅ Appel au DAO pour vérifier login
    const user = await UserDAO.verifyLogin(email, password);
    if (!user)
      return new Response(
        JSON.stringify({ error: "Email ou mot de passe incorrect" }),
        { status: 401 }
      );

    // Créer token simple (base64)
    const token = Buffer.from(JSON.stringify(user)).toString("base64");
    
    const cookieStore = await cookies()
    cookieStore.set("authToken", token, {
      httpOnly: true,
      path: "/",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 1 jour
    });

    return new Response(JSON.stringify({ user }), { status: 200 });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
