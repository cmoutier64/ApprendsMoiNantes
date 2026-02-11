import pool from "@/db/db";

export const SessionDAO = {
  // Récupérer toutes les sessions
  getAllSessions: async () => {
    const result = await pool.query("SELECT * FROM sessions;");
    return result.rows;
  },

  // Récupérer une session par ID
  getById: async (id) => {
    const result = await pool.query("SELECT * FROM sessions WHERE id = $1;", [id]);
    return result.rows[0];
  },

  // Récupérer les sessions d'un professeur par profil ID
  getByProfId: async (prof_id) => {
    const result = await pool.query(
      "SELECT * FROM sessions WHERE prof_id = $1;",
      [prof_id]
    );
    return result.rows;
  },

  // Créer une session pour un professeur
  createSessionByProfId: async ({ parent_id, subject_id, title, start_time, end_time, visio, price }, prof_id) => {
    const result = await pool.query(
      `INSERT INTO sessions (prof_id, parent_id, subject_id, title, start_time, end_time, visio, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *;`,
      [prof_id, parent_id, subject_id, title, start_time, end_time, visio, price]
    );
    return result.rows[0];
  },

  // Récupérer les étudiants/profiles inscrits à une session
  getProfilesBySession: async (session_id) => {
    const result = await pool.query(
      `SELECT p.id, p.firstname, p.role, p.level, p.created_at
       FROM session_student ss
       JOIN profiles p ON ss.student_id = p.id
       WHERE ss.session_id = $1;`,
      [session_id]
    );
    return result.rows;
  },

  // Modifier une session
  modifySession: async ({ prof_id, parent_id, subject_id, title, start_time, end_time, visio, price }, session_id) => {
    const result = await pool.query(
      `UPDATE sessions
       SET prof_id = $1,
           parent_id = $2,
           subject_id = $3,
           title = $4,
           start_time = $5,
           end_time = $6,
           visio = $7,
           price = $8
       WHERE id = $9
       RETURNING *;`,
      [prof_id, parent_id, subject_id, title, start_time, end_time, visio, price, session_id]
    );
    return result.rows[0];
  },

  // Supprimer une session
  deleteSession: async (session_id) => {
    const result = await pool.query(
      "DELETE FROM sessions WHERE id = $1 RETURNING *;",
      [session_id]
    );
    return result.rows[0];
  },

  // Inscrire un profil/étudiant à une session
  registerProfileInSession: async ({ profile_id }, session_id) => {
    const result = await pool.query(
      `INSERT INTO session_student (student_id, session_id)
       VALUES ($1, $2)
       RETURNING *;`,
      [profile_id, session_id]
    );
    return result.rows[0];
  },
};