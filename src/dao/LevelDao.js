import pool from "@/db/db";

export const LevelDAO = {
  // Récupérer tous les niveaux
  getAllLevels: async () => {
    const result = await pool.query("SELECT * FROM levels;");
    return result.rows;
  },

  // Récupère un niveau par ID
  getById: async (id) => {
    const result = await pool.query(
      `SELECT * FROM levels WHERE id = $1;`,
      [id]
    );
    return result.rows[0];
  },
};