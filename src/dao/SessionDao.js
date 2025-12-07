import pool from "@/db/db";

export const SessionDAO = {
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
    }
};