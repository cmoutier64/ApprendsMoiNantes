import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

/**
 * GET /api/files/:userId/:filename
 * Sert un fichier uploadé de manière sécurisée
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