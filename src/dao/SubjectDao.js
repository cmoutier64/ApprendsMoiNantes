import pool from "@/db/db";

export const SubjectDAO = {
  // Récuperer toutes les matières
  getAllSubjects: async () => {
    const result = await pool.query("SELECT * FROM subjects");
    return result.rows;
  },

  // Récupère une matière par ID
  getById: async (id) => {
    const result = await pool.query(`
      SELECT * FROM subjects
      WHERE id = $1
    `, [id]);
    return result.rows[0];
  },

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
  },

  // Créer une matière
  createSubject: async ({name}) => {
    const result = await pool.query(`
       INSERT INTO subjects (name)
       VALUES ($1)
       RETURNING *;
    `, [name])
    return result.rows[0];
  },

  // Modifier une matière
  modifySubject: async ({ name }, id) => {
        const result = await pool.query(
        `UPDATE subjects SET name = $1
        WHERE id = $2;`,
        [name, id]
        );
        return result.rows[0];
    },

  // Supprimer une matière
  deleteSubject: async (id) => {
      const result = await pool.query("DELETE FROM subjects where id = $1;", [id]);
      return result.rows[0];
  },

  getProfessorsBySubject: async (id) => {
    const result = await pool.query(`
        SELECT u.id, u.firstname, u.lastname, u.email, u.created_at 
        FROM prof_subjects ps
        JOIN users u ON ps.prof_id = u.id
        WHERE ps.subject_id = $1;
        `, [id]);
    return result.rows;
},
};