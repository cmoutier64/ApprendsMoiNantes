import pool from "@/db/db";

/**
 * @module ProfileDAO
 * @description Couche d'accès aux données pour la table `profiles`.
 * Un profil représente un rôle spécifique (PARENT, PROFESSOR, STUDENT, ADMIN)
 * associé à un compte utilisateur. Un même utilisateur peut avoir plusieurs profils.
 */
export const ProfileDAO = {
  /**
   * Récupère un profil par son identifiant, avec le nom du niveau et le nom de famille du propriétaire.
   * @param {number} id - L'identifiant du profil.
   * @returns {Promise<Object|undefined>} Le profil enrichi, ou `undefined` s'il n'existe pas.
   */
  getById: async (id) => {
    const result = await pool.query(
      `SELECT p.*, l.name AS level, u.lastname
      FROM profiles p
      LEFT JOIN levels l ON p.level_id = l.id
      LEFT JOIN users u ON p.owner_id = u.id
      WHERE p.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  /**
   * Récupère les sessions auxquelles un élève est inscrit.
   * @param {number} id - L'identifiant du profil étudiant.
   * @returns {Promise<Array>} Liste des sessions avec le nom de la matière.
   */
  getSessionsByProfileId: async (id) => {
    const result = await pool.query(
      `SELECT s.*, sub.name as subject
      FROM session_student ss
      JOIN sessions s ON ss.session_id = s.id
      JOIN subjects sub ON s.subject_id = sub.id
      WHERE ss.student_id = $1`,
      [id]
    );
    return result.rows;
  },

  /**
   * Récupère les sessions créées par un professeur.
   * @param {number} id - L'identifiant du profil professeur.
   * @returns {Promise<Array>} Liste des sessions avec le nom de la matière.
   */
  getSessionsByProfId: async (id) => {
    const result = await pool.query(
      `SELECT s.*, sub.name as subject
       FROM sessions s
       JOIN subjects sub ON s.subject_id = sub.id
       WHERE s.prof_id = $1`,
      [id]
    );
    return result.rows;
  },

  /**
   * Récupère les sessions réservées par un parent.
   * @param {number} id - L'identifiant du profil parent.
   * @returns {Promise<Array>} Liste des sessions avec le nom de la matière.
   */
  getSessionsByParentId: async (id) => {
    const result = await pool.query(
      `SELECT s.*, sub.name as subject
       FROM sessions s
       JOIN subjects sub ON s.subject_id = sub.id
       WHERE s.parent_id = $1`,
      [id]
    );
    console.log("ai", result.rows)
    return result.rows;
  },

  /**
   * Récupère tous les profils appartenant à un utilisateur donné.
   * Utile pour lister les enfants d'un parent.
   * @param {number} ownerId - L'identifiant de l'utilisateur propriétaire.
   * @returns {Promise<Array>} Liste des profils avec le nom du niveau associé.
   */
  getByOwnerId: async (ownerId) => {
    const result = await pool.query(
      `SELECT profiles.*, levels.name AS level
      FROM profiles
      LEFT JOIN levels ON profiles.level_id = levels.id
      WHERE owner_id = $1`,
      [ownerId]
    );
    return result.rows;
  },

  /**
   * Crée un nouveau profil pour un utilisateur.
   * @param {Object} param0 - Les données du profil.
   * @param {number} param0.owner_id - L'identifiant de l'utilisateur propriétaire.
   * @param {string} param0.firstname - Prénom affiché sur le profil.
   * @param {string} param0.role - Rôle du profil : `PARENT`, `PROFESSOR`, `STUDENT` ou `ADMIN`.
   * @param {number|null} param0.level_id - Identifiant du niveau scolaire (utile pour les élèves).
   * @param {string|null} param0.description - Description libre du profil.
   * @returns {Promise<Object>} Le profil créé.
   */
  createProfile: async ({ owner_id, firstname, role, level_id, description }) => {
    const result = await pool.query(
      `INSERT INTO profiles (owner_id, firstname, role, level_id, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *;`,
      [owner_id, firstname, role, level_id, description || null]
    );
    return result.rows[0];
  },

  /**
   * Met à jour toutes les informations d'un profil existant.
   * @param {Object} param0 - Les nouvelles valeurs du profil.
   * @param {number} param0.owner_id - Identifiant du propriétaire.
   * @param {string} param0.firstname - Prénom.
   * @param {string} param0.role - Rôle.
   * @param {number|null} param0.level_id - Niveau scolaire.
   * @param {string|null} param0.description - Description.
   * @param {string|null} param0.profile_pic - URL de la photo de profil.
   * @param {boolean} param0.is_certified - Indique si le professeur est certifié.
   * @param {string|null} param0.teaching_city - Ville d'enseignement (pour les professeurs).
   * @param {number} profile_id - L'identifiant du profil à modifier.
   * @returns {Promise<Object>} Le profil mis à jour.
   */
  modifyProfile: async ({ owner_id, firstname, role, level_id, description, profile_pic, is_certified, teaching_city }, profile_id) => {
    const result = await pool.query(
      `UPDATE profiles
       SET owner_id = $1,
           firstname = $2,
           role = $3,
           level_id = $4,
           description = $5,
           profile_pic = $6,
           is_certified = $7,
           teaching_city = $8
       WHERE id = $9
       RETURNING *;`,
      [owner_id, firstname, role, level_id || null, description || null, profile_pic || null, is_certified ?? false, teaching_city || null, profile_id]
    );
    return result.rows[0];
  },

  /**
   * Supprime un profil par son identifiant.
   * @param {number} profile_id - L'identifiant du profil à supprimer.
   * @returns {Promise<Object|undefined>} Le profil supprimé.
   */
  deleteProfile: async (profile_id) => {
    const result = await pool.query(
      "DELETE FROM profiles WHERE id = $1 RETURNING *;",
      [profile_id]
    );
    return result.rows[0];
  },

  /**
   * Retourne tous les profils ayant le rôle `PROFESSOR`.
   * @returns {Promise<Array>} Liste de tous les professeurs.
   */
  getProfessors: async () => {
    const result = await pool.query("SELECT * FROM profiles WHERE role = 'PROFESSOR';");
    return result.rows;
  },

  /**
   * Retourne tous les profils professeurs ayant `is_certified = TRUE`.
   * @returns {Promise<Array>} Liste des professeurs certifiés.
   */
  getCertifiedProfessors: async () => {
    const result = await pool.query("SELECT * FROM profiles WHERE role = 'PROFESSOR' AND is_certified = TRUE;");
    return result.rows;
  },
};
