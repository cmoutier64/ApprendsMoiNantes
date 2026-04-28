import { SessionDAO } from "@/dao/SessionDao";

/**
 * @swagger
 * /api/sessions/{id}/notes:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Récupérer les notes des élèves d'une session
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Liste des notes
 *       500:
 *         description: Erreur serveur
 *   patch:
 *     tags:
 *       - Sessions
 *     summary: Mettre à jour la note d'un élève pour une session
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: "1"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - student_id
 *             properties:
 *               student_id:
 *                 type: integer
 *                 example: 6
 *               notes:
 *                 type: string
 *                 example: "Très bon travail cette semaine !"
 *     responses:
 *       200:
 *         description: Note mise à jour
 *       400:
 *         description: student_id requis
 *       404:
 *         description: Association session/élève introuvable
 *       500:
 *         description: Erreur serveur
 */
// GET /api/sessions/[id]/notes  → toutes les notes des élèves
export async function GET(req, res) {
  try {
    const session_id = (await res.params).id;
    const notes = await SessionDAO.getStudentNotes(session_id);
    return new Response(JSON.stringify(notes), { status: 200 });
  } catch (err) {
    console.error("GET /sessions/[id]/notes error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// PATCH /api/sessions/[id]/notes
// Body: { student_id: number, notes: string }
export async function PATCH(req, res) {
  try {
    const session_id = (await res.params).id;
    const body = await req.json();
    const { student_id, notes } = body;

    if (!student_id) {
      return new Response(JSON.stringify({ error: "student_id requis" }), { status: 400 });
    }

    const updated = await SessionDAO.updateStudentNote(session_id, student_id, notes);
    if (!updated) {
      return new Response(JSON.stringify({ error: "Association session/élève introuvable" }), { status: 404 });
    }
    return new Response(JSON.stringify(updated), { status: 200 });
  } catch (err) {
    console.error("PATCH /sessions/[id]/notes error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
