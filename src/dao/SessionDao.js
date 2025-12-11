import pool from "@/db/db";

export const SessionDAO = {
    getAllSessions: async () => {
        const result = await pool.query("SELECT * FROM sessions");
        return result.rows;
    },

    getById: async (id) => {
        const result = await pool.query("SELECT * FROM sessions WHERE id = $1", [id]);
        return result.rows[0];
    },

    getByProfId: async (prof_id) => {
        const result = await pool.query(`
            SELECT * FROM sessions
            WHERE prof_id = $1;
            `, [prof_id]);
        return result.rows;
    },

    createSessionByProfId: async ({parent_id, subject_id, title, start_time, end_time, visio, price}, prof_id) => {
        const result = await pool.query(`
            INSERT INTO sessions (prof_id, parent_id, subject_id, title, start_time, end_time, visio, price)
            VALUES 
            ($1, $2, $3, $4, $5, $6, $7, $8);
            `, [prof_id, parent_id, subject_id, title, start_time, end_time, visio, price]);
        return result.rows;
    },

    getChildsBySession: async (id) => {
        const result = await pool.query(`
            SELECT c.parent_id, c.firstname, c.level, c.created_at 
            FROM session_child sc
            JOIN childs c ON sc.child_id = c.id
            WHERE sc.session_id = $1;
            `, [id]);
        return result.rows;
    },

    modifySession: async ({ prof_id, parent_id, subject_id, title, start_time, end_time, visio, price }, id) => {
        const result = await pool.query(
        `UPDATE sessions SET prof_id = $1,
        parent_id = $2,
        subject_id = $3,
        title = $4,
        start_time = $5,
        end_time = $6,
        visio = $7,
        price = $8
        WHERE id = $9;`,
        [prof_id, parent_id, subject_id, title, start_time, end_time, visio, price, id]
        );
        return result.rows[0];
    },

    // Supprimer une session
    deleteSession: async (id) => {
        const result = await pool.query("DELETE FROM sessions where id = $1;", [id]);
        return result.rows[0];
    },

    // Inscrire un enfant à une session
    registerChildInSession: async ({child_id}, id) => {
        const result = await pool.query(`
            INSERT INTO session_child (child_id, session_id)
            VALUES 
            ($1, $2);
            `, [child_id, id]);
        return result.rows[0];
    },

};