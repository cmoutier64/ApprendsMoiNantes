import pool from "@/db/db";

export const SubjectDAO = {
  // Récupère les matières d'un prof par ID
  getByProfId: async (prof_id) => {
    const result = await pool.query(`
      SELECT s.id, s.name, ps.level 
      FROM subjects s
      JOIN prof_subjects ps ON s.id = ps.subject_id
      WHERE ps.prof_id = $1;
    `, [prof_id]);
    return result.rows;
  },

  // Créer lien entre matière et prof par prof ID
  createLink: async ({subject_id, level}, prof_id) => {
    const result = await pool.query(`
       INSERT INTO prof_subjects (prof_id, subject_id, level)
       VALUES ($1, $2, $3)
       RETURNING *;
    `, [prof_id, subject_id, level])
    return result.rows[0];
  }
};