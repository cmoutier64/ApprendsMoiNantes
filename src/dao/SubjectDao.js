import pool from "@/db/db";

/**
 * @module SubjectDAO
 * @description Couche d'accès aux données pour les tables `subjects` et `prof_subjects`.
 * Gère les matières enseignées et leur association aux profils professeurs
 * (avec le niveau scolaire et le tarif horaire correspondants).
 */
export const SubjectDAO = {
  /**
   * Récupère toutes les matières disponibles.
   * @returns {Promise<Array>} Liste de toutes les matières.
   */
  getAllSubjects: async () => {
    const result = await pool.query("SELECT * FROM subjects;");
    return result.rows;
  },

  /**
   * Récupère une matière par son identifiant.
   * @param {number} id - L'identifiant de la matière.
   * @returns {Promise<Object|undefined>} La matière trouvée, ou `undefined`.
   */
  getById: async (id) => {
    const result = await pool.query(
      `SELECT * FROM subjects WHERE id = $1;`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Récupère les matières enseignées par un professeur, avec le niveau scolaire et le tarif.
   * @param {number} profile_id - L'identifiant du profil professeur.
   * @returns {Promise<Array>} Liste des matières avec `level_id`, `level` (nom) et `price`.
   */
  getByProfId: async (profile_id) => {
    const result = await pool.query(
      `
      SELECT s.id, s.name, l.id AS level_id, l.name AS level, ps.price
      FROM subjects s
      JOIN prof_subjects ps ON s.id = ps.subject_id
      JOIN levels l ON ps.level_id = l.id
      WHERE ps.prof_id = $1;
      `,
      [profile_id]
    );
    return result.rows;
  },

  /**
   * Crée un lien entre une matière, un niveau et un profil professeur (table `prof_subjects`).
   * Ce lien définit également le tarif horaire pratiqué par le professeur pour cette combinaison.
   * @param {Object} param0 - Les données du lien.
   * @param {number} param0.subject_id - L'identifiant de la matière.
   * @param {number} param0.level_id - L'identifiant du niveau scolaire.
   * @param {number} param0.price - Le tarif horaire en euros.
   * @param {number} profile_id - L'identifiant du profil professeur.
   * @returns {Promise<Object>} L'entrée `prof_subjects` créée.
   */
  createLink: async ({ subject_id, level_id, price }, profile_id) => {
    const result = await pool.query(
      `
      INSERT INTO prof_subjects (prof_id, subject_id, level_id, price)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
      `,
      [profile_id, subject_id, level_id, price]
    );
    return result.rows[0];
  },

  /**
   * Supprime tous les liens matière-niveau-tarif d'un professeur.
   * Utilisé avant de réinsérer les nouvelles matières lors d'une mise à jour du profil.
   * @param {number} profile_id - L'identifiant du profil professeur.
   * @returns {Promise<number>} Le nombre de lignes supprimées.
   */
  clearLinksByProfId: async (profile_id) => {
    const result = await pool.query(
      `DELETE FROM prof_subjects WHERE prof_id = $1;`,
      [profile_id]
    );
    return result.rowCount;
  },

  /**
   * Crée une nouvelle matière.
   * @param {Object} param0 - Les données de la matière.
   * @param {string} param0.name - Le nom de la matière (doit être unique).
   * @returns {Promise<Object>} La matière créée.
   */
  createSubject: async ({ name }) => {
    const result = await pool.query(
      `
      INSERT INTO subjects (name)
      VALUES ($1)
      RETURNING *;
      `,
      [name]
    );
    return result.rows[0];
  },

  /**
   * Modifie le nom d'une matière existante.
   * @param {Object} param0 - Les nouvelles données.
   * @param {string} param0.name - Le nouveau nom de la matière.
   * @param {number} id - L'identifiant de la matière à modifier.
   * @returns {Promise<Object>} La matière mise à jour.
   */
  modifySubject: async ({ name }, id) => {
    const result = await pool.query(
      `
      UPDATE subjects SET name = $1
      WHERE id = $2
      RETURNING *;
      `,
      [name, id]
    );
    return result.rows[0];
  },

  /**
   * Supprime une matière par son identifiant.
   * @param {number} id - L'identifiant de la matière à supprimer.
   * @returns {Promise<Object|undefined>} La matière supprimée.
   */
  deleteSubject: async (id) => {
    const result = await pool.query(
      `
      DELETE FROM subjects
      WHERE id = $1
      RETURNING *;
      `,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Récupère tous les professeurs qui enseignent une matière donnée,
   * avec le niveau scolaire et le tarif pratiqués.
   * @param {number} subject_id - L'identifiant de la matière.
   * @returns {Promise<Array>} Liste des professeurs avec leur niveau et tarif.
   */
  getProfessorsBySubject: async (subject_id) => {
    const result = await pool.query(
      `
      SELECT p.id, p.firstname, p.role, p.owner_id, p.created_at, l.name AS level, ps.price
      FROM prof_subjects ps
      JOIN profiles p ON ps.prof_id = p.id
      JOIN levels l ON ps.level_id = l.id
      WHERE ps.subject_id = $1;
      `,
      [subject_id]
    );
    return result.rows;
  },
};
