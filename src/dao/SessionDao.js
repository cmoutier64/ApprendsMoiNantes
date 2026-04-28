import pool from "@/db/db";

/**
 * @module SessionDAO
 * @description Couche d'accès aux données pour la table `sessions` et `session_student`.
 * Une session représente un cours particulier entre un professeur, un parent et un ou plusieurs élèves.
 * Le cycle de vie d'une session suit l'enum `status_session` :
 * `ATTENTE` → `VALIDEE` | `REJETEE` | `ATTENTE_DE_PAIEMENT` → `TERMINEE`.
 */
export const SessionDAO = {
  /**
   * Récupère toutes les sessions de la base de données.
   * @returns {Promise<Array>} Liste de toutes les sessions.
   */
  getAllSessions: async () => {
    const result = await pool.query("SELECT * FROM sessions;");
    return result.rows;
  },

  /**
   * Récupère une session par son identifiant.
   * @param {number} id - L'identifiant de la session.
   * @returns {Promise<Object|undefined>} La session trouvée, ou `undefined`.
   */
  getById: async (id) => {
    const result = await pool.query("SELECT * FROM sessions WHERE id = $1;", [id]);
    return result.rows[0];
  },

  /**
   * Récupère toutes les sessions d'un professeur, enrichies avec la matière,
   * les informations du parent et de l'élève inscrit.
   * @param {number} prof_id - L'identifiant du profil professeur.
   * @returns {Promise<Array>} Liste des sessions enrichies, triées par date décroissante.
   */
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

  /**
   * Crée une nouvelle session de cours pour un professeur donné.
   * Le statut initial est `ATTENTE` (valeur par défaut en base).
   * @param {Object} param0 - Les données de la session.
   * @param {number} param0.parent_id - Identifiant du profil parent réservant la session.
   * @param {number} param0.subject_id - Identifiant de la matière enseignée.
   * @param {string} param0.start_time - Date et heure de début (ISO 8601).
   * @param {string} param0.end_time - Date et heure de fin (ISO 8601).
   * @param {boolean} param0.visio - `true` si la session se déroule en visioconférence.
   * @param {number} param0.price - Prix de la session en euros.
   * @param {number} prof_id - L'identifiant du profil professeur.
   * @returns {Promise<Object>} La session créée.
   */
  createSessionByProfId: async ({ parent_id, subject_id, start_time, end_time, visio, price }, prof_id) => {
    const result = await pool.query(
      `INSERT INTO sessions (prof_id, parent_id, subject_id, start_time, end_time, visio, price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *;`,
      [prof_id, parent_id, subject_id, start_time, end_time, visio, price]
    );
    return result.rows[0];
  },

  /**
   * Récupère les profils (élèves) inscrits à une session, avec leur niveau et leurs notes.
   * @param {number} session_id - L'identifiant de la session.
   * @returns {Promise<Array>} Liste des profils inscrits avec niveau et notes.
   */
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

  /**
   * Met à jour les informations d'une session existante.
   * Les champs `status`, `prof_confirmed` et `parent_confirmed` sont mis à jour
   * uniquement si une valeur non nulle est fournie (via COALESCE).
   * @param {Object} param0 - Les nouvelles valeurs de la session.
   * @param {number} param0.prof_id - Identifiant du professeur.
   * @param {number} param0.parent_id - Identifiant du parent.
   * @param {number} param0.subject_id - Identifiant de la matière.
   * @param {string} param0.start_time - Date de début.
   * @param {string} param0.end_time - Date de fin.
   * @param {boolean} param0.visio - Mode visioconférence.
   * @param {number} param0.price - Prix.
   * @param {string|null} param0.status - Nouveau statut (`ATTENTE`, `VALIDEE`, etc.).
   * @param {boolean|null} param0.prof_confirmed - Confirmation du professeur.
   * @param {boolean|null} param0.parent_confirmed - Confirmation du parent.
   * @param {number} session_id - L'identifiant de la session à modifier.
   * @returns {Promise<Object>} La session mise à jour.
   */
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

  /**
   * Enregistre la confirmation d'une session par le professeur ou le parent.
   * Si les deux ont confirmé, le statut de la session passe automatiquement à `TERMINEE`.
   * @param {number} session_id - L'identifiant de la session.
   * @param {string} role - Le rôle de celui qui confirme : `'PROFESSOR'` ou `'PARENT'`.
   * @returns {Promise<Object>} La session mise à jour avec son nouveau statut.
   */
  confirm: async (session_id, role) => {
    const column = role === 'PROFESSOR' ? 'prof_confirmed' : 'parent_confirmed';
    await pool.query(
      `UPDATE sessions SET ${column} = TRUE WHERE id = $1;`,
      [session_id]
    );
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

  /**
   * Met à jour la note (appréciation texte) d'un élève pour une session donnée.
   * @param {number} session_id - L'identifiant de la session.
   * @param {number} student_id - L'identifiant du profil élève.
   * @param {string} notes - Le texte de la note ou de l'appréciation.
   * @returns {Promise<Object|undefined>} L'entrée `session_student` mise à jour.
   */
  updateStudentNote: async (session_id, student_id, notes) => {
    const result = await pool.query(
      `UPDATE session_student SET notes = $1
       WHERE session_id = $2 AND student_id = $3
       RETURNING *;`,
      [notes, session_id, student_id]
    );
    return result.rows[0];
  },

  /**
   * Récupère les notes de tous les élèves inscrits à une session.
   * @param {number} session_id - L'identifiant de la session.
   * @returns {Promise<Array>} Liste des notes avec prénom et niveau de chaque élève.
   */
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

  /**
   * Supprime une session par son identifiant.
   * @param {number} session_id - L'identifiant de la session à supprimer.
   * @returns {Promise<Object|undefined>} La session supprimée.
   */
  deleteSession: async (session_id) => {
    const result = await pool.query(
      "DELETE FROM sessions WHERE id = $1 RETURNING *;",
      [session_id]
    );
    return result.rows[0];
  },

  /**
   * Inscrit un profil élève à une session existante.
   * @param {Object} param0 - Les données d'inscription.
   * @param {number} param0.profile_id - L'identifiant du profil élève à inscrire.
   * @param {number} session_id - L'identifiant de la session.
   * @returns {Promise<Object>} L'entrée `session_student` créée.
   */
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
