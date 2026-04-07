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
      `SELECT 
          s.*,
          sub.name AS subject_name,
          parent.firstname AS parent_firstname,
          parent.profile_pic AS parent_pic,
          student.firstname AS student_firstname,
          student.profile_pic AS student_pic
       FROM sessions s
       LEFT JOIN subjects sub ON s.subject_id = sub.id
       LEFT JOIN profiles parent ON s.parent_id = parent.id
       LEFT JOIN session_student ss ON s.id = ss.session_id
       LEFT JOIN profiles student ON ss.student_id = student.id
       WHERE s.prof_id = $1
       ORDER BY s.start_time DESC;`,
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
      `SELECT p.id, p.firstname, p.role, l.name as level, p.created_at
       FROM session_student ss
       JOIN profiles p ON ss.student_id = p.id
       JOIN levels l ON p.level_id = l.id
       WHERE ss.session_id = $1;`,
      [session_id]
    );

    return result.rows;
  },

  // Modifier une session
  modifySession: async ({ prof_id, parent_id, subject_id, title, start_time, end_time, visio, price, status }, session_id) => {
    const result = await pool.query(
      `UPDATE sessions
       SET prof_id = $1,
           parent_id = $2,
           subject_id = $3,
           title = $4,
           start_time = $5,
           end_time = $6,
           visio = $7,
           price = $8,
           status = COALESCE($9, status)
       WHERE id = $10
       RETURNING *;`,
      [prof_id, parent_id, subject_id, title, start_time, end_time, visio, price, status, session_id]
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