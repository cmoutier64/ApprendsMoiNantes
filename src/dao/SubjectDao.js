import pool from "@/db/db";

export const SubjectDAO = {
  // Récupérer toutes les matières
  getAllSubjects: async () => {
    const result = await pool.query("SELECT * FROM subjects;");
    return result.rows;
  },

  // Récupère une matière par ID
  getById: async (id) => {
    const result = await pool.query(
      `SELECT * FROM subjects WHERE id = $1;`,
      [id]
    );
    return result.rows[0];
  },

  // Récupère les matières d'un profil (professeur) par ID
  getByProfId: async (profile_id) => {
    const result = await pool.query(
      `
      SELECT s.id, s.name, ps.level
      FROM subjects s
      JOIN prof_subjects ps ON s.id = ps.subject_id
      WHERE ps.prof_id = $1;
      `,
      [profile_id]
    );
    return result.rows;
  },

  // Créer lien entre matière et profil (professeur)
  createLink: async ({ subject_id, level }, profile_id) => {
    const result = await pool.query(
      `
      INSERT INTO prof_subjects (prof_id, subject_id, level)
      VALUES ($1, $2, $3)
      RETURNING *;
      `,
      [profile_id, subject_id, level]
    );
    return result.rows[0];
  },

  // Supprimer tous les liens matières pour un profil (professeur)
  clearLinksByProfId: async (profile_id) => {
    const result = await pool.query(
      `DELETE FROM prof_subjects WHERE prof_id = $1;`,
      [profile_id]
    );
    return result.rowCount;
  },

  // Créer une matière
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

  // Modifier une matière
  modifySubject: async ({ name }, id) => {
    const result = await pool.query(
      `
      UPDATE subjects SET name = $1
      WHERE id = $2;
      `,
      [name, id]
    );
    return result.rows[0];
  },

  // Supprimer une matière
  deleteSubject: async (id) => {
    const result = await pool.query(
      `DELETE FROM subjects WHERE id = $1;`,
      [id]
    );
    return result.rows[0];
  },

  // Récupérer les professeurs d'une matière
  getProfessorsBySubject: async (subject_id) => {
    const result = await pool.query(
      `
      SELECT p.id, p.firstname, p.role, p.level, p.owner_id, p.created_at
      FROM prof_subjects ps
      JOIN profiles p ON ps.prof_id = p.id
      WHERE ps.subject_id = $1;
      `,
      [subject_id]
    );
    return result.rows;
  },
};