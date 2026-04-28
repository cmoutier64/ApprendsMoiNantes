import pool from "@/db/db";

/**
 * @module RessourceDAO
 * @description Couche d'accès aux données pour la table `ressources`.
 * Les ressources sont des fichiers (PDF, images) attachés à une session de cours
 * par le professeur à destination des élèves.
 */
export const RessourceDAO = {
  /**
   * Récupère toutes les ressources associées à une session, triées par ID décroissant (plus récentes en premier).
   * @param {number} session_id - L'identifiant de la session.
   * @returns {Promise<Array>} Liste des ressources de la session.
   */
  getBySessionId: async (session_id) => {
    const result = await pool.query(
      `SELECT * FROM ressources WHERE session_id = $1 ORDER BY id DESC;`,
      [session_id]
    );
    return result.rows;
  },

  /**
   * Ajoute une nouvelle ressource à une session.
   * @param {Object} param0 - Les données de la ressource.
   * @param {number} param0.session_id - L'identifiant de la session à laquelle rattacher le fichier.
   * @param {string} param0.file_url - Le chemin ou l'URL d'accès au fichier stocké.
   * @param {string} param0.file_name - Le nom original du fichier.
   * @param {string|null} param0.description - Description facultative du contenu du fichier.
   * @returns {Promise<Object>} La ressource créée.
   */
  create: async ({ session_id, file_url, file_name, description }) => {
    const result = await pool.query(
      `INSERT INTO ressources (session_id, file_url, file_name, description)
       VALUES ($1, $2, $3, $4)
       RETURNING *;`,
      [session_id, file_url, file_name, description || null]
    );
    return result.rows[0];
  },

  /**
   * Supprime une ressource par son identifiant.
   * @param {number} ressource_id - L'identifiant de la ressource à supprimer.
   * @returns {Promise<Object|undefined>} La ressource supprimée.
   */
  delete: async (ressource_id) => {
    const result = await pool.query(
      `DELETE FROM ressources WHERE id = $1 RETURNING *;`,
      [ressource_id]
    );
    return result.rows[0];
  },
};
