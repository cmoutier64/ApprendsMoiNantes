import pool from "@/db/db";

export const ReviewDAO = {
  // Récupérer les avis d'un profil professeur
  getReviewsByProfId: async (id) => {
    const result = await pool.query(
      `SELECT * FROM reviews WHERE prof_id = $1 ORDER BY created_at DESC;`,
      [id]
    );
    return result.rows;
  },

  // Récupérer les 3 meilleurs avis de l'application
  getTopReviews: async () => {
    const result = await pool.query(
      `SELECT * FROM reviews WHERE rate >= 4 ORDER BY rate DESC, created_at DESC LIMIT 3;`
    );
    return result.rows;
  },

  // Ajouter un nouvel avis
  createReview: async (profId, parentId, title, description, rate) => {
    const result = await pool.query(
      `INSERT INTO reviews (prof_id, parent_id, title, description, rate) VALUES ($1, $2, $3, $4, $5) RETURNING *;`,
      [profId, parentId, title, description, rate]
    );
    return result.rows[0];
  },
};
