import { SessionDAO } from '@/dao/SessionDao';
import { UserDAO } from '@/dao/UserDao';
import { cookies } from 'next/headers';

async function getAuthSession() {
  const token = (await cookies()).get('authToken')?.value;
  if (!token) return null;
  try { return JSON.parse(Buffer.from(token, 'base64').toString('utf-8')); }
  catch { return null; }
}

/**
 * @swagger
 * /api/sessions/{id}:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Récupérer une session
 *     description: Retourne une session à partir de son identifiant
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Session trouvée
 *       500:
 *         description: Server error
 */
// GET /api/sessions/[id]
export async function GET(req, res) {
  try {
    const id = (await res.params).id;
    const sessions = await SessionDAO.getById(id);
    return new Response(JSON.stringify(sessions), { status: 200 });
  } catch (err) {
    console.error("GET /sessions/[id]", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/sessions/{id}:
 *   put:
 *     tags:
 *       - Sessions
 *     summary: Modifier une session
 *     description: Met à jour une session existante
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "1"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Session mise à jour
 *       404:
 *         description: Session non trouvée
 *       500:
 *         description: Server error
 */
// PUT /api/sessions/[id]
export async function PUT(req, res) {
  try {
    // Bloquer si compte suspendu
    const authSession = await getAuthSession();
    if (authSession?.id) {
      const currentUser = await UserDAO.getUserById(authSession.id);
      if (currentUser?.status === 'SUSPENDU') {
        return new Response(
          JSON.stringify({ error: "Votre compte est suspendu. Vous ne pouvez pas modifier cette session." }),
          { status: 403 }
        );
      }
    }

    const body = await req.json();
    const id = (await res.params).id;

    const session = await SessionDAO.getById(id);
    if (!session) {
      return new Response(
        JSON.stringify({ error: `Session with ID ${id} not found` }),
        { status: 404 }
      );
    }
    const updatedSession = await SessionDAO.modifySession(
      { ...session, ...body },
      id
    );
    return new Response(JSON.stringify(updatedSession), { status: 200 });
  } catch (err) {
    console.error("PUT /sessions/[id] error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

/**
 * @swagger
 * /api/sessions/{id}:
 *   delete:
 *     tags:
 *       - Sessions
 *     summary: Supprimer une session
 *     description: Supprime une session à partir de son identifiant
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         allowEmptyValue: false
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Session supprimée
 *       500:
 *         description: Server error
 */
// DELETE /api/sessions/[id]
export async function DELETE(req, res) {
  try {
    const id = (await res.params).id;
    const session = await SessionDAO.deleteSession(id);
    return new Response(JSON.stringify(session), { status: 200 });
  } catch (err) {
    console.error("DELETE /sessions/[id]", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
