import path from "path";

/**
 * @module uploadUtils
 * @description Utilitaires pour la gestion des fichiers uploadés par les utilisateurs.
 * Les fichiers sont stockés hors du dossier `public/` pour garantir la confidentialité :
 * ils ne sont jamais servis directement par le serveur web, mais via des routes API sécurisées.
 *
 * Structure de stockage :
 * - Documents utilisateurs : `uploads/users/{userId}/{type}{ext}` (ex : `identity.pdf`)
 * - Ressources de session : `uploads/sessions/{sessionId}/{filename}`
 */

/**
 * Types MIME autorisés pour l'upload de fichiers.
 * Seuls les PDF et les formats image courants sont acceptés.
 * @constant {string[]}
 */
export const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

/**
 * Taille maximale autorisée pour un fichier uploadé (5 Mo).
 * @constant {number}
 */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Types de documents acceptés pour les profils utilisateurs.
 * Chaque clé correspond au nom de fichier utilisé pour le stockage.
 * @constant {{ identity: string, diploma: string, picture: string }}
 */
export const DOCUMENT_TYPES = {
  identity: "identity",
  diploma: "diploma",
  picture: "picture",
};

/**
 * Retourne le chemin absolu du dossier d'upload d'un utilisateur.
 * Le dossier est créé hors de `public/` pour empêcher l'accès direct par URL.
 * @param {number|string} userId - L'identifiant de l'utilisateur.
 * @returns {string} Le chemin absolu vers `uploads/users/{userId}/` (à la racine du projet).
 * @example
 * getUserUploadDir(42) // → '/app/uploads/users/42'
 */
export function getUserUploadDir(userId) {
  return path.join(process.cwd(), "uploads", "users", String(userId));
}

/**
 * Génère le nom de fichier de stockage à partir du type de document et du nom original.
 * Le nom original est ignoré : seul le type et l'extension sont conservés pour éviter
 * les collisions et faciliter la gestion (un seul fichier par type par utilisateur).
 * @param {string} documentType - Le type de document : `'identity'`, `'diploma'` ou `'picture'`.
 * @param {string} originalName - Le nom original du fichier (utilisé uniquement pour extraire l'extension).
 * @returns {string} Le nom de fichier final (ex : `'diploma.pdf'`, `'picture.jpg'`).
 * @example
 * getDocumentFileName('diploma', 'mon-diplome-2024.PDF') // → 'diploma.pdf'
 */
export function getDocumentFileName(documentType, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  return `${documentType}${ext}`;
}

/**
 * Nettoie un nom de fichier en remplaçant les caractères dangereux ou non standard.
 * Protège contre les injections de chemin (`../`) et les noms de fichiers malformés.
 * @param {string} name - Le nom de fichier à nettoyer.
 * @returns {string} Le nom nettoyé : uniquement alphanumériques, `.`, `-`, `_`, en minuscules.
 * @example
 * sanitizeFileName('Mon Fichier (2024)!.pdf') // → 'mon_fichier__2024__.pdf'
 */
export function sanitizeFileName(name) {
  return name
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_{2,}/g, "_")
    .toLowerCase();
}
