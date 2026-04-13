import pool from "@/db/db";

export const RessourceDAO = {
  // Récupérer toutes les ressources d'une session
  getBySessionId: async (session_id) => {
    const result = await pool.query(
      `SELECT * FROM ressources WHERE session_id = $1 ORDER BY id DESC;`,
      [session_id]
    );
    return result.rows;
  },

  // Ajouter une ressource à une session
  create: async ({ session_id, file_url, file_name, description }) => {
    const result = await pool.query(
      `INSERT INTO ressources (session_id, file_url, file_name, description)
       VALUES ($1, $2, $3, $4)
       RETURNING *;`,
      [session_id, file_url, file_name, description || null]
    );
    return result.rows[0];
  },

  // Supprimer une ressource
  delete: async (ressource_id) => {
    const result = await pool.query(
      `DELETE FROM ressources WHERE id = $1 RETURNING *;`,
      [ressource_id]
    );
    return result.rows[0];
  },
};
