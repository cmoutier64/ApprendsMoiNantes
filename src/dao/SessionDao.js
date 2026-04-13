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
  createSessionByProfId: async ({ parent_id, subject_id, start_time, end_time, visio, price }, prof_id) => {
    const result = await pool.query(
      `INSERT INTO sessions (prof_id, parent_id, subject_id, start_time, end_time, visio, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *;`,
      [prof_id, parent_id, subject_id, start_time, end_time, visio, price]
    );
    return result.rows[0];
  },

  // Récupérer les étudiants/profiles inscrits à une session
  getProfilesBySession: async (session_id) => {
    const result = await pool.query(
      `SELECT p.id, p.firstname, p.role, l.name as level, p.created_at, ss.notes
       FROM session_student ss
       JOIN profiles p ON ss.student_id = p.id
       LEFT JOIN levels l ON p.level_id = l.id
       WHERE ss.session_id = $1;`,
      [session_id]
    );
    return result.rows;
  },

  // Modifier une session
  modifySession: async ({ prof_id, parent_id, subject_id, start_time, end_time, visio, price, status, prof_confirmed, parent_confirmed }, session_id) => {
    const result = await pool.query(
      `UPDATE sessions
       SET prof_id = $1,
           parent_id = $2,
           subject_id = $3,
           start_time = $4,
           end_time = $5,
           visio = $6,
           price = $7,
           status = COALESCE($8, status),
           prof_confirmed = COALESCE($9, prof_confirmed),
           parent_confirmed = COALESCE($10, parent_confirmed)
       WHERE id = $11
       RETURNING *;`,
      [prof_id, parent_id, subject_id, start_time, end_time, visio, price, status, prof_confirmed ?? null, parent_confirmed ?? null, session_id]
    );
    return result.rows[0];
  },

  // Confirmer une session (prof ou parent) et basculer en TERMINEE si les deux ont confirmé
  confirm: async (session_id, role) => {
    const column = role === 'PROFESSOR' ? 'prof_confirmed' : 'parent_confirmed';
    // Met à jour le flag de confirmation
    await pool.query(
      `UPDATE sessions SET ${column} = TRUE WHERE id = $1;`,
      [session_id]
    );
    // Vérifie si les deux ont confirmé → passe en TERMINEE
    const check = await pool.query(
      `SELECT prof_confirmed, parent_confirmed FROM sessions WHERE id = $1;`,
      [session_id]
    );
    const { prof_confirmed, parent_confirmed } = check.rows[0];
    if (prof_confirmed && parent_confirmed) {
      await pool.query(
        `UPDATE sessions SET status = 'TERMINEE' WHERE id = $1;`,
        [session_id]
      );
    }
    const updated = await pool.query(`SELECT * FROM sessions WHERE id = $1;`, [session_id]);
    return updated.rows[0];
  },

  // Mettre à jour la note d'un élève pour une session
  updateStudentNote: async (session_id, student_id, notes) => {
    const result = await pool.query(
      `UPDATE session_student SET notes = $1
       WHERE session_id = $2 AND student_id = $3
       RETURNING *;`,
      [notes, session_id, student_id]
    );
    return result.rows[0];
  },

  // Récupérer les notes de tous les élèves d'une session
  getStudentNotes: async (session_id) => {
    const result = await pool.query(
      `SELECT ss.student_id, ss.notes, p.firstname, l.name as level
       FROM session_student ss
       JOIN profiles p ON ss.student_id = p.id
       LEFT JOIN levels l ON p.level_id = l.id
       WHERE ss.session_id = $1;`,
      [session_id]
    );
    return result.rows;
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