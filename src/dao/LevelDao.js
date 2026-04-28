import pool from "@/db/db";

/**
 * @module LevelDAO
 * @description Couche d'accès aux données pour la table `levels`.
 * Les niveaux scolaires (ex : Maternelle, CM2, 6e, Terminale) sont des données
 * de référence utilisées pour qualifier les profils élèves et les offres des professeurs.
 */
export const LevelDAO = {
  /**
   * Récupère tous les niveaux scolaires disponibles.
   * @returns {Promise<Array>} Liste de tous les niveaux.
   */
  getAllLevels: async () => {
    const result = await pool.query("SELECT * FROM levels;");
    return result.rows;
  },

  /**
   * Récupère un niveau scolaire par son identifiant.
   * @param {number} id - L'identifiant du niveau.
   * @returns {Promise<Object|undefined>} Le niveau trouvé, ou `undefined` s'il n'existe pas.
   */
  getById: async (id) => {
    const result = await pool.query(
      `SELECT * FROM levels WHERE id = $1;`,
      [id]
    );
    return result.rows[0];
  },
};
