import pool from "@/db/db";

export const ChildDAO = {
  // Retourne les enfatns d'un parent par ID
  getByParentId : async (parentId) => {
    const result = await pool.query("SELECT * FROM childs WHERE parent_id = $1", [parentId]);
    return result.rows;
  },

  // Crée un enfant
  createChild: async ({ firstname, level }, parent_id) => {
    const result = await pool.query(
      `INSERT INTO childs (parent_id, firstname, level)
       VALUES ($1, $2, $3)
       RETURNING *;`,
      [parent_id, firstname, level]
    );
    return result.rows[0];
  },


};

