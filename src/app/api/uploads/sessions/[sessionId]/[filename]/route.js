import { readFile } from "fs/promises";
import path from "path";

const MIME_MAP = {
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".txt": "text/plain",
  ".zip": "application/zip",
  ".mp4": "video/mp4",
};

function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  return MIME_MAP[ext] || "application/octet-stream";
}

/**
 * @swagger
 * /api/uploads/sessions/{sessionId}/{filename}:
 *   get:
 *     tags:
 *       - Uploads
 *     summary: Récupérer une ressource de cours d'une session
 *     description: Sert un fichier de ressource pédagogique depuis le stockage privé d'une session
 *     parameters:
 *       - name: sessionId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: "1"
 *       - name: filename
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           example: "exercices_ch3.pdf"
 *     responses:
 *       200:
 *         description: Fichier servi avec succès
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       404:
 *         description: Fichier introuvable
 *       500:
 *         description: Erreur serveur
 */
// GET /api/uploads/sessions/[sessionId]/[filename]
export async function GET(req, { params }) {
  try {
    const { sessionId, filename } = await params;

    // Sécurité : interdire les path traversal (ex: ../../etc/passwd)
    const safeFilename = path.basename(filename);
    const safeSessionId = String(parseInt(sessionId, 10));

    const filePath = path.join(
      process.cwd(),
      "uploads",
      "sessions",
      safeSessionId,
      safeFilename
    );

    const buffer = await readFile(filePath);
    const mimeType = getMimeType(safeFilename);

    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `inline; filename="${safeFilename}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err) {
    if (err.code === "ENOENT") {
      return new Response(JSON.stringify({ error: "Fichier introuvable" }), { status: 404 });
    }
    console.error("GET /uploads/sessions error:", err.message);
    return new Response(JSON.stringify({ error: "Erreur serveur" }), { status: 500 });
  }
}
