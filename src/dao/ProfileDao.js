import pool from "@/db/db";

export const ProfileDAO = {
  // Récupérer un profile par ID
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

  // Récupérer les sessions d’un étudiant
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

  // Récupérer les sessions d’un prof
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

  // Récupérer les sessions d’un parent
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

  // Récupérer les profiles appartenant à un user (ex parent -> enfants)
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

  // Créer un profile
  createProfile: async ({ owner_id, firstname, role, level_id, description }) => {
    const result = await pool.query(
      `INSERT INTO profiles (owner_id, firstname, role, level_id, description)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *;`,
      [owner_id, firstname, role, level_id, description || null]
    );
    return result.rows[0];
  },

  // Modifier un profile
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

  // Supprimer un profile
  deleteProfile: async (profile_id) => {
    const result = await pool.query(
      "DELETE FROM profiles WHERE id = $1 RETURNING *;",
      [profile_id]
    );
    return result.rows[0];
  },

  // Retourne tous les professeurs
  getProfessors: async () => {
    const result = await pool.query("SELECT * FROM profiles WHERE role = 'PROFESSOR';");
    return result.rows;
  },

  // Retourne tous les professeurs certifiés
  getCertifiedProfessors: async () => {
    const result = await pool.query("SELECT * FROM profiles WHERE role = 'PROFESSOR' AND is_certified = TRUE;");
    return result.rows;
  },
};