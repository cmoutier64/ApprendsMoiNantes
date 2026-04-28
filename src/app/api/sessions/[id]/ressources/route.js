import { RessourceDAO } from "@/dao/RessourceDao";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

/**
 * @swagger
 * /api/sessions/{id}/ressources:
 *   get:
 *     tags:
 *       - Sessions
 *     summary: Lister les ressources partagées d'une session
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: "1"
 *     responses:
 *       200:
 *         description: Liste des ressources
 *       500:
 *         description: Erreur serveur
 *   post:
 *     tags:
 *       - Sessions
 *     summary: Uploader une ressource pour une session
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               description:
 *                 type: string
 *                 example: "Exercices chapitre 3"
 *     responses:
 *       201:
 *         description: Ressource créée
 *       400:
 *         description: Fichier requis
 *       500:
 *         description: Erreur serveur
 */
// GET /api/sessions/[id]/ressources
export async function GET(req, res) {
  try {
    const session_id = (await res.params).id;
    const ressources = await RessourceDAO.getBySessionId(session_id);
    return new Response(JSON.stringify(ressources), { status: 200 });
  } catch (err) {
    console.error("GET /sessions/[id]/ressources error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}

// POST /api/sessions/[id]/ressources  (multipart/form-data)
// Fields: file (File), description (string)
export async function POST(req, res) {
  try {
    const session_id = (await res.params).id;
    const formData = await req.formData();
    const file = formData.get("file");
    const description = formData.get("description") || "";

    if (!file || typeof file === "string") {
      return new Response(JSON.stringify({ error: "Fichier requis" }), { status: 400 });
    }

    // Sauvegarde locale dans /uploads/sessions/:id/
    const buffer = Buffer.from(await file.arrayBuffer());
    const uploadDir = path.join(process.cwd(), "uploads", "sessions", String(session_id));
    await mkdir(uploadDir, { recursive: true });
    const fileName = `${Date.now()}_${file.name}`;
    await writeFile(path.join(uploadDir, fileName), buffer);

    const file_url = `/api/uploads/sessions/${session_id}/${fileName}`;

    const ressource = await RessourceDAO.create({
      session_id,
      file_url,
      file_name: file.name,
      description,
    });

    return new Response(JSON.stringify(ressource), { status: 201 });
  } catch (err) {
    console.error("POST /sessions/[id]/ressources error:", err.message);
    return new Response(JSON.stringify({ error: "Server Error" }), { status: 500 });
  }
}
