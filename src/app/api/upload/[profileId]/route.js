/**
 * @swagger
 * /api/upload/{profileId}:
 *   post:
 *     summary: Upload un document justificatif pour un professeur
 *     description: >
 *       Uploade un fichier (pièce d'identité, diplôme ou photo) sur le serveur
 *       dans le dossier dédié à l'utilisateur (public/uploads/users/{userId}/)
 *       et met à jour la table `prof_validations` avec l'URL du fichier.
 *     tags:
 *       - Upload
 *     parameters:
 *       - in: path
 *         name: profileId
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID du profil professeur
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - documentType
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Fichier à uploader (PDF, JPG, PNG, WEBP — max 5 MB)
 *               documentType:
 *                 type: string
 *                 enum: [identity, diploma, picture]
 *                 description: Type de document à uploader
 *     responses:
 *       200:
 *         description: Fichier uploadé avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 path:
 *                   type: string
 *                   example: /uploads/users/42/diploma.pdf
 *       400:
 *         description: Requête invalide
 *       500:
 *         description: Erreur serveur
 */

import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { FileUploadDao } from "@/dao/FileUploadDao";
import {
  ALLOWED_TYPES,
  MAX_FILE_SIZE,
  DOCUMENT_TYPES,
  getUserUploadDir,
  getDocumentFileName,
} from "@/lib/uploadUtils";

export async function POST(req, { params }) {
  try {
    const { profileId } = await params;

    // ── 1. Récupérer le owner_id (user) à partir du profil ──
    const userId = await FileUploadDao.getOwnerIdByProfileId(profileId);

    if (!userId) {
      return NextResponse.json(
        { error: "Profil introuvable" },
        { status: 404 }
      );
    }

    // ── 2. Lire le FormData ──
    const formData = await req.formData();
    const file = formData.get("file");
    const documentType = formData.get("documentType");

    // ── 3. Validations ──
    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "Aucun fichier fourni" },
        { status: 400 }
      );
    }

    if (!documentType || !DOCUMENT_TYPES[documentType]) {
      return NextResponse.json(
        {
          error: `Type de document invalide. Types autorisés : ${Object.keys(DOCUMENT_TYPES).join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: "Type de fichier non autorisé. Formats acceptés : PDF, JPG, PNG, WEBP" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Fichier trop lourd (max 5 MB)" },
        { status: 400 }
      );
    }

    // ── 4. Créer le dossier utilisateur s'il n'existe pas ──
    const uploadDir = getUserUploadDir(userId);
    await fs.mkdir(uploadDir, { recursive: true });

    // ── 5. Supprimer l'ancien fichier du même type (si existant) ──
    try {
      const existingFiles = await fs.readdir(uploadDir);
      for (const existingFile of existingFiles) {
        // Supprimer tout fichier qui commence par le documentType (ex: identity.pdf, identity.png)
        if (existingFile.startsWith(documentType + ".")) {
          await fs.unlink(path.join(uploadDir, existingFile));
        }
      }
    } catch {
      // Le dossier vient d'être créé ou erreur non bloquante, on continue
    }

    // ── 6. Générer le nom de fichier et sauvegarder ──
    const fileName = getDocumentFileName(documentType, file.name);
    const filePath = path.join(uploadDir, fileName);

    // Convertir le fichier Web en Buffer et écrire sur disque
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await fs.writeFile(filePath, buffer);

    // Chemin relatif publiquement accessible (depuis /public)
    const publicPath = `/uploads/users/${userId}/${fileName}`;

    // ── 6. Mettre à jour la BDD selon le type de document ──
    if (documentType === "identity") {
      await FileUploadDao.updateIdentityCardUrl(profileId, publicPath);
    } else if (documentType === "diploma") {
      await FileUploadDao.updateDiplomaUrl(profileId, publicPath);
    } else if (documentType === "picture") {
      // Stocker la photo de profil dans user_infos
      await FileUploadDao.updateProfilePicByOwnerId(userId, publicPath);
    }

    return NextResponse.json(
      { success: true, path: publicPath },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur lors de l'upload :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}