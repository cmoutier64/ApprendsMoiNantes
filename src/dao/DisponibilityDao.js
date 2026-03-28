import pool from "@/db/db";

export const DisponibilityDAO = {
  // Récupérer les disponibilités d'un professeur
  getByProfId: async (prof_id) => {
    const result = await pool.query(
      `SELECT * FROM disponibilities WHERE prof_id = $1 ORDER BY start_time ASC`,
      [prof_id]
    );
    return result.rows;
  },

  // Ajouter une nouvelle disponibilité
  addAvailability: async ({ prof_id, start_time, end_time, is_recurring }) => {
    const result = await pool.query(
      `INSERT INTO disponibilities (prof_id, start_time, end_time, is_recurring)
       VALUES ($1, $2, $3, $4)
       RETURNING *;`,
      [prof_id, start_time, end_time, is_recurring || false]
    );
    return result.rows[0];
  },

  // Modifier une disponibilité existante
  updateAvailability: async (id, { start_time, end_time, is_recurring }) => {
    const result = await pool.query(
      `UPDATE disponibilities
       SET start_time = $1, end_time = $2, is_recurring = $3
       WHERE id = $4
       RETURNING *;`,
      [start_time, end_time, is_recurring, id]
    );
    return result.rows[0];
  },

  // Supprimer une disponibilité
  deleteAvailability: async (id) => {
    const result = await pool.query(
      "DELETE FROM disponibilities WHERE id = $1 RETURNING *;",
      [id]
    );
    return result.rows[0];
  }
};
