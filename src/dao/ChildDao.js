import pool from "@/db/db";

export const ChildDAO = {
  // Retourne un enfant par son ID
  getById: async (id) => {
    const result = await pool.query("SELECT * FROM childs WHERE id = $1", [id]);
    return result.rows[0];
  },

  // Retourne toutes les sessions d'un enfant par son ID
  getSessionsById: async (id) => {
    const result = await pool.query("SELECT * FROM session_child sc JOIN sessions s ON sc.session_id = s.id WHERE sc.child_id = $1", [id]);
    return result.rows;
  },

  // Retourne les enfants d'un parent par ID
  getByParentId: async (parentId) => {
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

  // modifier un enfant
  modifyChild: async ({ parent_id, firstname, level }, child_id) => {
    const result = await pool.query(
      `UPDATE childs SET parent_id = $1,
      firstname = $2,
      level = $3
      WHERE id = $4;`,
      [parent_id, firstname, level, child_id]
    );
    return result.rows[0];
  },

  // Supprimer un enfant
  deleteChild: async (child_id) => {
    const result = await pool.query("DELETE FROM childs where id = $1;", [child_id]);
    return result.rows[0];
  },

};

