import path from "path";

// Types de fichiers autorisés
export const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Taille maximale (5 MB)
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Types de documents autorisés et leur nom de fichier correspondant
export const DOCUMENT_TYPES = {
  identity: "identity",
  diploma: "diploma",
  picture: "picture",
};

/**
 * Retourne le chemin du dossier d'upload pour un utilisateur donné.
 * Les fichiers sont stockés hors du dossier public pour garantir la confidentialité.
 * Exemple : uploads/users/42  (à la racine du projet, jamais servi directement)
 */
export function getUserUploadDir(userId) {
  return path.join(process.cwd(), "uploads", "users", String(userId));
}

/**
 * Génère le nom de fichier final basé sur le type de document.
 * Ex : "diploma.pdf", "identity.png", "picture.jpg"
 */
export function getDocumentFileName(documentType, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  return `${documentType}${ext}`;
}

/**
 * Nettoie un nom de fichier pour enlever les caractères dangereux.
 */
export function sanitizeFileName(name) {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .toLowerCase();
}
