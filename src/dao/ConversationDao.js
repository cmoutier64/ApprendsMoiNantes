import pool from "@/db/db";
import { responseCookiesToRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";

export const ConversationDAO = {
    // Récupérer toutes les conversations d'un utilisateur (user_id)
    getByUserId: async (userId) => {
        const query = `
        SELECT 
            c.id,
            c.prof_id,
            c.parent_id,
            c.updated_at,
            CASE 
                WHEN c.prof_id = $1 THEN u2.firstname 
                ELSE u1.firstname 
            END AS other_user_name,
            CASE 
                WHEN c.prof_id = $1 THEN u2.email 
                ELSE u1.email 
            END AS other_user_email,
            last_msg.content AS last_message_content,
            last_msg.created_at AS last_message_date,
            last_msg.is_read AS last_message_is_read,
            last_msg.sender_id AS last_message_sender_id
        FROM conversations c
        JOIN users u1 ON c.prof_id = u1.id
        JOIN users u2 ON c.parent_id = u2.id
        LEFT JOIN LATERAL (
            SELECT content, created_at, is_read, sender_id
            FROM messages m
            WHERE m.conversation_id = c.id
            ORDER BY m.created_at DESC
            LIMIT 1
        ) last_msg ON TRUE
        WHERE c.prof_id = $1 OR c.parent_id = $1
        ORDER BY c.updated_at DESC
        `;
        
        const result = await pool.query(query, [userId]);
        return result.rows;
    },

    // Récupère toutes les conversations
    getAllConvs: async () => {
        const query = "SELECT * FROM conversations";
        const result = await pool.query(query);
        return result.rows;
    },

    // Supprime une conversation par ID
    deleteConv: async (id) => {
        const result = await pool.query("DELETE FROM conversations where id = $1;", [id]);
        return result.rows[0];
    },

    getMessagesById: async (id) => {
        const result = await pool.query("SELECT * FROM messages WHERE conversation_id = $1;", [id]);
        return result.rows;
    },

    getLastMessage: async (conversationId) => {
        const query = `
            SELECT * 
            FROM messages 
            WHERE conversation_id = $1 
            ORDER BY created_at DESC 
            LIMIT 1
        `;
        const result = await pool.query(query, [conversationId]);
        return result.rows[0];
    },

    createMessage: async (conversationId, senderId, content) => {
        const query = `
            INSERT INTO messages (conversation_id, sender_id, content)
            VALUES ($1, $2, $3)
            RETURNING *;
        `;
        const result = await pool.query(query, [conversationId, senderId, content]);
        
        // Update conversation updated_at
        await pool.query("UPDATE conversations SET updated_at = NOW() WHERE id = $1", [conversationId]);
        
        return result.rows[0];
    },

    
};

