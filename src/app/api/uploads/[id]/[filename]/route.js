import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

/**
 * @swagger
 * /api/uploads/{id}/{filename}:
 *   get:
 *     tags:
 *       - Uploads
 *     summary: Récupérer un fichier privé d'un utilisateur
 *     description: Sert un fichier uploadé (diplôme, identité, photo) depuis le stockage privé du serveur
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de l'utilisateur (owner)
 *         schema:
 *           type: string
 *           example: "2"
 *       - name: filename
 *         in: path
 *         required: true
 *         description: Nom du fichier
 *         schema:
 *           type: string
 *           example: "diploma.pdf"
 *     responses:
 *       200:
 *         description: Fichier servi avec succès
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Paramètres invalides
 *       403:
 *         description: Accès interdit (path traversal)
 *       404:
 *         description: Fichier introuvable
 *       500:
 *         description: Erreur serveur
 */
export async function GET(req, { params }) {
  try {
    const { id: userId, filename } = await params;

    // Vérifications de base
    if (!userId || !filename) {
      return new NextResponse("Paramètres invalides", { status: 400 });
    }

    // Protection contre attaques de type ../
    if (filename.includes("..")) {
      return new NextResponse("Accès interdit", { status: 403 });
    }

    // Chemin vers le fichier privé
    const filePath = path.join(process.cwd(), "uploads", "users", String(userId), filename);

    // Vérifier si le fichier existe
    try {
      await fs.access(filePath);
    } catch {
      return new NextResponse("Fichier introuvable", { status: 404 });
    }

    // Lire le fichier
    const fileBuffer = await fs.readFile(filePath);

    // Déterminer le type MIME
    const ext = filename.split(".").pop()?.toLowerCase();
    const mimeTypes = {
      pdf: "application/pdf",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
    };
    const contentType = mimeTypes[ext] || "application/octet-stream";

    // Retourner le fichier
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
      },
    });

  } catch (error) {
    console.error("Erreur GET fichier :", error);
    return new NextResponse("Erreur serveur", { status: 500 });
  }
}