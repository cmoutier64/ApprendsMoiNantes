import pool from "@/db/db";

export const ConversationDAO = {
    // Récupérer toutes les conversations d'un utilisateur (user_id)
    getByUserId: async (userId) => {
        const query = `
        SELECT 
            c.id,
            c.updated_at,
            CASE 
                WHEN c.prof_id = $1 THEN u2.firstname 
                ELSE u1.firstname 
            END AS other_user_name,
            -- Idem pour l'avatar ou le role
            CASE 
                WHEN c.prof_id = $1 THEN u2.email 
                ELSE u1.email 
            END AS other_user_email
        FROM conversations c
        JOIN users u1 ON c.prof_id = u1.id
        JOIN users u2 ON c.parent_id = u2.id
        WHERE c.prof_id = $1 OR c.parent_id = $1
        ORDER BY c.updated_at DESC
        `;
        
        const result = await pool.query(query, [userId]);
        return result.rows;
    },
};

